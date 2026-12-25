// @ts-check
/**
 * @file
 * A site's question (Shell.updatePrompt): what it wants and the answers, or
 * for a link to another app, whether to open it. It's laid out out of sight
 * and says how tall it came out (the view is sized to it), then comes down
 * from under the toolbar ('reveal'), and goes back up once it's answered
 * ('hide'). The answers only count once it's been in sight for a moment,
 * so a click meant for the page just as it appears can't answer it. A
 * camera, microphone or speakers come with a choice of which, where there's
 * more than one; a screen, with the screens and windows to choose from.
 */

const ARM_DELAY = 500; // ms
const APP_ARM_DELAY = 1000; // (a link to another app: as long as Firefox's own dialog for it waits)
const ARM_MOST = 20; // (early clicks put it off, but by no more than this many delays, as in Firefox)
const panel = document.getElementById('panel');

/** @type {Record<string, string>} */
const ICONS = {
  camera: '<rect x="1.75" y="4.25" width="9" height="7.5" rx="1.5"/><path d="M10.75 7 14.25 5v6l-3.5-2"/>',
  microphone:
    '<rect x="5.75" y="1.75" width="4.5" height="8" rx="2.25"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25"/>',
  screen: '<rect x="1.75" y="2.5" width="12.5" height="8.5" rx="1.5"/><path d="M5.5 14h5M8 11v3"/>',
  speaker:
    '<path d="M2.5 6.25v3.5h2.5l3.5 3V3.25L5 6.25z"/><path d="M11 5.75a3.25 3.25 0 0 1 0 4.5M12.75 3.75a6 6 0 0 1 0 8.5"/>',
  location:
    '<path d="M8 14.25s4.5-4.1 4.5-7.75a4.5 4.5 0 0 0-9 0c0 3.65 4.5 7.75 4.5 7.75z"/><circle cx="8" cy="6.5" r="1.6"/>',
  bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.25 1.5H2.75z"/><path d="M6.5 14a1.6 1.6 0 0 0 3 0"/>',
  paste:
    '<path d="M10.5 3H12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h1.5"/><rect x="5.5" y="1.75" width="5" height="2.5" rx="1"/>',
  midi: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M6 13V8.5M10 13V8.5M5 3v5.5h2V3M9 3v5.5h2V3"/>',
  window: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 6h12"/>',
  close: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
};
/**
 * One of `ICONS` as SVG markup (an empty picture for a name there isn't).
 *
 * @param {string} name
 * @returns {string}
 */
const svg = (name) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

// What each kind's list is called, read aloud.
/** @type {Record<string, string>} */
const LIST_NAMES = {
  camera: 'shell-prompt-camera',
  microphone: 'shell-prompt-microphone',
  screen: 'shell-prompt-screen-or-window',
  speaker: 'shell-prompt-speakers',
};

/** @type {PromptModel|null} */
let current = null; // the question showing
let armedAt = Infinity; // when its answers start to count
let armedFrom = Infinity; // when they would have, before any early clicks put it off
let answered = false;
/** @type {Record<string, string>} */
let picks = {}; // which camera, screen... is chosen: { [kind]: value }

/**
 * How long the question showing must be in sight before its answers count:
 * longer for a link to another app.
 *
 * @returns {number} ms
 */
const armDelay = () => (current?.app ? APP_ARM_DELAY : ARM_DELAY);

promptBar.onShow((model) => {
  stopCaptures();
  current = model;
  armedAt = armedFrom = Infinity;
  answered = false;
  picks = Object.fromEntries((model.choices ?? []).map((c) => [c.kind, c.value ?? '']));
  document.body.classList.toggle('wide', Boolean(model.wide));
  render(model);
  report();
});
// (Again whenever the window comes to the front or the prompt moves: the
// wait starts over, so what's under the pointer then can't be clicked at once.)
promptBar.onReveal(() => {
  document.body.classList.add('open');
  if (!current || answered) return;
  const at = Date.now() + armDelay();
  armedAt = Number.isFinite(armedAt) ? Math.max(armedAt, at) : at;
  armedFrom = at;
});
promptBar.onHide(() => {
  document.body.classList.remove('open');
  armedAt = armedFrom = Infinity;
  stopCaptures();
});

/**
 * How tall it is: laid out out of sight first (which is why it's measured
 * here, not left to the observer, which waits for a frame), then again if
 * it changes (a narrower pane wraps it, a warning comes up).
 */
function report() {
  if (current) promptBar.size(current.id, panel.offsetHeight);
}
new ResizeObserver(report).observe(panel);

/**
 * The question laid out: its title and words, what's asked for and which of
 * each to use, its checkbox and its answers.
 *
 * @param {PromptModel} model the question, as the main process sends it
 */
function render(model) {
  const parts = [];
  const title = document.createElement('div');
  title.className = 'title';
  title.id = 'title';
  title.textContent = model.title;
  parts.push(title);
  for (const words of [model.text, model.note]) {
    if (!words) continue;
    const text = document.createElement('div');
    text.className = 'text';
    text.textContent = words;
    parts.push(text);
  }
  if (model.lines?.length) {
    const wants = document.createElement('div');
    wants.className = 'wants';
    for (const line of model.lines) {
      const want = document.createElement('div');
      want.className = 'want';
      want.innerHTML = svg(line.icon);
      want.append(line.text);
      const block = document.createElement('div');
      block.append(want);
      const choice = (model.choices ?? []).find((c) => c.kind === line.kind);
      if (choice) block.append(...chooser(choice));
      wants.append(block);
    }
    parts.push(wants);
  }
  const warning = document.createElement('div');
  warning.className = 'warning';
  warning.id = 'warning';
  warning.setAttribute('role', 'alert'); // (said as it comes up)
  warning.hidden = true;
  parts.push(warning);
  let box = null;
  if (model.checkbox) {
    const check = document.createElement('label');
    check.className = 'check';
    box = document.createElement('input');
    box.type = 'checkbox';
    check.append(box, model.checkbox);
    parts.push(check);
  }
  const buttons = document.createElement('div');
  buttons.className = 'buttons';
  for (const b of model.buttons) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `choice${b.primary ? ' primary' : ''}`;
    button.textContent = b.label;
    if (b.needs?.length) button.dataset.needs = b.needs.join(' ');
    button.addEventListener('click', () => choose(b.id, box?.checked));
    buttons.append(button);
  }
  parts.push(buttons);
  if (model.close) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.setAttribute('aria-label', t('shell-prompt-not-now'));
    close.innerHTML = svg('close');
    close.addEventListener('click', () => choose('dismiss'));
    parts.push(close);
  }
  panel.replaceChildren(...parts);
  update();
}

/**
 * Which of a kind (`choice`): one, said; more, a list to choose from; a
 * screen's, pictures of each (screenPicker).
 *
 * @param {{ kind: string, items: MediaChoice[] }} choice
 * @returns {HTMLElement[]} none, with no items
 */
function chooser(choice) {
  const { kind, items } = choice;
  if (!items.length) return [];
  if (kind === 'screen') return [screenPicker(items)];
  if (items.length === 1 && kind !== 'screen') {
    const one = document.createElement('div');
    one.className = 'device-one';
    one.title = items[0].label;
    // (A device's name runs its own way, so one too long keeps its beginning; in
    // an element of its own, for its line's margin to stay the interface's.)
    const name = document.createElement('div');
    name.className = 'name';
    name.dir = 'auto';
    name.textContent = items[0].label;
    one.append(name);
    return [one];
  }
  const list = document.createElement('div');
  list.className = 'devices';
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', LIST_NAMES[kind] ? t(LIST_NAMES[kind]) : kind);
  /** @type {[string|null, MediaChoice[]][]} */
  const groups =
    kind === 'screen'
      ? [
          [t('shell-prompt-screens'), items.filter((i) => i.type === 'screen')],
          [t('shell-prompt-windows'), items.filter((i) => i.type !== 'screen')],
        ]
      : [[null, items]];
  for (const [heading, members] of groups) {
    if (!members.length) continue;
    if (heading && groups.every(([, m]) => m.length)) {
      const label = document.createElement('div');
      label.className = 'devices-group';
      label.textContent = heading;
      list.append(label);
    }
    for (const item of members) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'device';
      row.setAttribute('role', 'radio');
      row.dataset.kind = kind;
      row.dataset.value = item.value;
      row.title = item.label;
      const dot = document.createElement('span');
      dot.className = 'dot';
      const name = document.createElement('span');
      name.className = 'name';
      name.dir = 'auto';
      name.textContent = item.label;
      row.append(dot, name);
      row.addEventListener('click', () => pick(kind, item.value));
      list.append(row);
    }
  }
  // Up and down go along the list, choosing as they go.
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const rows = [...list.querySelectorAll('.device')];
    const at = rows.indexOf(document.activeElement);
    const next = /** @type {HTMLElement|undefined} */ (
      rows[Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]
    );
    next?.focus();
    if (next) pick(kind, next.dataset.value);
  });
  return [list];
}

// ---- Choosing a screen or window to share ----------------------------------
// Windows and screens, a tab each, as pictures side by side, none chosen to
// begin with. Each picture is taken once, one at a time (a moment's capture
// of it, as Firefox's panel previews one: allowed for our pages this
// session, permissions.mjs); the one chosen is shown live. Every capture
// stops once it's answered or put away.

const THUMB = { width: 320, height: 200 };
let shots = new Map(); // value -> its picture (a canvas), once taken
let tiles = new Map(); // value -> its tile, shown or not (on the other tab)
let shooting = 0; // which round of pictures is being taken (a new question starts another)
/** @type {{ value: string, stream: MediaStream, video: HTMLVideoElement }|null} */
let live = null; // the chosen one, live
let liveRound = 0;

/**
 * A promise kept `ms` later.
 *
 * @param {number} ms
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The screens and windows to share, as pictures: a tab for each sort (when
 * there are both), the arrow keys going along them, choosing as they go. Their
 * pictures are taken once it's on the page.
 *
 * @param {MediaChoice[]} items at least one
 * @returns {HTMLElement}
 */
function screenPicker(items) {
  const wrap = document.createElement('div');
  wrap.className = 'picker';
  // (Each tab's name as the code knows it, and as it's shown.)
  const sections = /** @type {[string, string, MediaChoice[]][]} */ ([
    ['Windows', t('shell-prompt-windows'), items.filter((i) => i.type !== 'screen')],
    ['Screens', t('shell-prompt-screens'), items.filter((i) => i.type === 'screen')],
  ]).filter(([, , members]) => members.length);
  const grid = document.createElement('div');
  grid.className = 'tiles';
  grid.setAttribute('role', 'radiogroup');
  grid.setAttribute('aria-label', t('shell-prompt-screen-or-window'));
  tiles = new Map(items.map((item) => [item.value, tile(item)]));
  const show = (/** @type {string} */ name) => {
    for (const tab of /** @type {NodeListOf<HTMLElement>} */ (wrap.querySelectorAll('.tab')))
      tab.setAttribute('aria-selected', String(tab.dataset.name === name));
    grid.replaceChildren(...sections.find(([n]) => n === name)[2].map((item) => tiles.get(item.value)));
    grid.scrollTop = 0;
  };
  if (sections.length > 1) {
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');
    for (const [name, label, members] of sections) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab';
      tab.setAttribute('role', 'tab');
      tab.dataset.name = name;
      tab.append(label);
      const count = document.createElement('span');
      count.className = 'count';
      count.textContent = String(members.length);
      tab.append(count);
      tab.addEventListener('click', () => show(name));
      tabs.append(tab);
    }
    wrap.append(tabs);
  }
  wrap.append(grid);
  show(sections[0][0]);
  // Arrow keys go along the pictures, choosing as they go (from the right,
  // in a right-to-left language).
  grid.addEventListener('keydown', (e) => {
    const along = document.dir === 'rtl' ? -1 : 1;
    const step = { ArrowRight: along, ArrowLeft: -along, ArrowDown: 3, ArrowUp: -3 }[e.key];
    if (!step) return;
    e.preventDefault();
    const shown = [...grid.querySelectorAll('.tile')];
    const at = Math.max(0, shown.indexOf(document.activeElement));
    const next = /** @type {HTMLElement|undefined} */ (shown[Math.max(0, Math.min(shown.length - 1, at + step))]);
    next?.focus();
    if (next) pick('screen', next.dataset.value);
  });
  // (Once it's on the page: what's shown first first.)
  setTimeout(() => takePictures(sections.flatMap(([, , members]) => members)), 0);
  return wrap;
}

/**
 * A screen's or window's tile in the picker: its icon (until its picture's
 * taken), a tick for when it's chosen, and its name. Clicked, it's the one
 * chosen.
 *
 * @param {MediaChoice} item type 'screen': a screen, anything else a window
 * @returns {HTMLButtonElement}
 */
function tile(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tile';
  button.setAttribute('role', 'radio');
  button.dataset.kind = 'screen';
  button.dataset.value = item.value;
  button.title = item.label;
  const thumb = document.createElement('span');
  thumb.className = 'thumb';
  thumb.innerHTML = svg(item.type === 'screen' ? 'screen' : 'window');
  const check = document.createElement('span');
  check.className = 'tick';
  check.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.25l2.75 2.75L12 5.5"/></svg>';
  const name = document.createElement('span');
  name.className = 'name';
  if (item.type !== 'screen') name.dir = 'auto'; // (a window's is its own; a screen's is the browser's words)
  name.textContent = item.label;
  button.append(thumb, check, name);
  button.addEventListener('click', () => pick('screen', item.value));
  return button;
}

/**
 * A screen's or window's capture, or null (gone since, or not allowed).
 *
 * @param {MediaChoice} item its `deviceId` and `source`
 * @param {number} frameRate frames a second
 * @returns {Promise<MediaStream|null>}
 */
async function capture(item, frameRate) {
  if (!item.deviceId || !navigator.mediaDevices?.getUserMedia) return null;
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { mediaSource: item.source, deviceId: { exact: item.deviceId }, frameRate, width: 960, height: 600 },
    });
  } catch {
    return null;
  }
}

/**
 * A capture stopped, every track of it (nothing for none).
 *
 * @param {MediaStream|null|undefined} stream
 */
const stopStream = (stream) => stream?.getTracks().forEach((t) => t.stop());

/**
 * One picture of each, in turn.
 *
 * @param {MediaChoice[]} items the screens and windows, in the order to take them
 */
async function takePictures(items) {
  const round = ++shooting;
  for (const item of items) {
    if (round !== shooting) return;
    if (shots.has(item.value)) continue;
    const stream = await capture(item, 5);
    if (!stream) continue;
    try {
      if (round !== shooting) return;
      const video = document.createElement('video');
      video.muted = true;
      video.srcObject = stream;
      await video.play();
      // (The first frame can come blank: the one after.)
      await new Promise((resolve) =>
        video.requestVideoFrameCallback ? video.requestVideoFrameCallback(resolve) : setTimeout(resolve, 200),
      );
      await wait(150);
      if (round !== shooting || !video.videoWidth) continue;
      const scale = Math.min(THUMB.width / video.videoWidth, THUMB.height / video.videoHeight, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      shots.set(item.value, canvas);
      const thumb = tiles.get(item.value)?.querySelector('.thumb');
      // (Under the live one, if it's chosen already.)
      if (thumb) thumb.replaceChildren(canvas, ...thumb.querySelectorAll('.live'));
    } catch {
      // (No picture of this one: its icon stays.)
    } finally {
      stopStream(stream);
    }
  }
}

/**
 * The chosen one, live, over its picture.
 *
 * @param {string} value the screen's or window's (one not among the choices:
 *   none shown live)
 */
async function showLive(value) {
  const item = current?.choices?.find((c) => c.kind === 'screen')?.items.find((i) => i.value === value);
  if (live?.value === value) return;
  stopLive();
  if (!item) return;
  const round = ++liveRound;
  const stream = await capture(item, 15);
  if (!stream) return;
  if (round !== liveRound || picks.screen !== value) return stopStream(stream);
  const video = document.createElement('video');
  video.className = 'live';
  video.muted = true;
  video.autoplay = true;
  video.srcObject = stream;
  live = { value, stream, video };
  tiles.get(value)?.querySelector('.thumb')?.append(video);
}

/**
 * The live capture stopped and taken off its tile (one still being started is
 * let go when it comes).
 */
function stopLive() {
  liveRound++;
  if (!live) return;
  stopStream(live.stream);
  live.video.remove();
  live = null;
}

/** Every capture stopped, and the pictures let go. */
function stopCaptures() {
  shooting++;
  stopLive();
  shots = new Map();
  tiles = new Map();
}

/**
 * `value` chosen as the `kind` to use (which camera, which screen...): shown
 * so, and a screen or window shown live.
 *
 * @param {string} kind 'camera', 'microphone', 'speaker' or 'screen'
 * @param {string} value
 */
function pick(kind, value) {
  picks[kind] = value;
  update();
  if (kind === 'screen') showLive(value);
}

/**
 * What's chosen shown; the main answer waiting until what it needs is
 * chosen; and the warning for sharing all of a screen, or the browser.
 */
function update() {
  for (const row of /** @type {NodeListOf<HTMLElement>} */ (panel.querySelectorAll('.device, .tile'))) {
    const on = picks[row.dataset.kind] === row.dataset.value;
    row.setAttribute('aria-checked', String(on));
    row.tabIndex = on || !picks[row.dataset.kind] ? 0 : -1;
  }
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (panel.querySelectorAll('.choice[data-needs]'))) {
    button.disabled = button.dataset.needs.split(' ').some((kind) => !picks[kind]);
  }
  const warning = /** @type {HTMLElement|null} */ (panel.querySelector('#warning'));
  if (!warning) return;
  const screen = current?.choices?.find((c) => c.kind === 'screen');
  const chosen = screen?.items.find((i) => i.value === picks.screen);
  warning.hidden = !chosen?.scary;
  const text = t(chosen?.type === 'screen' ? 'shell-prompt-warning-screen' : 'shell-prompt-warning-browser');
  if (warning.textContent !== text) warning.textContent = text;
}

/**
 * The question answered: the main process is told the answer, whether it's for
 * always, and what was chosen (which camera, screen...). Once only, and not too
 * soon: nothing before it's been in sight for a moment (a click that early puts
 * that off), nor while the window's in the background.
 *
 * @param {string} choice a button's id, 'dismiss' or 'cancel'
 * @param {boolean} [always=false] the checkbox ticked
 */
function choose(choice, always = false) {
  if (!current || answered) return;
  // (Not while the window's in the background: the click that brings it
  // forward isn't an answer.)
  let inactive = false;
  try {
    inactive = document.documentElement.matches(':-moz-window-inactive');
  } catch {}
  if (inactive) return;
  const now = Date.now();
  if (now < armedAt) {
    // (Too soon: and the wait starts over from this click.)
    if (Number.isFinite(armedAt))
      armedAt = Math.min(Math.max(armedAt, now + armDelay()), armedFrom + ARM_MOST * armDelay());
    return;
  }
  answered = true;
  armedAt = Infinity; // (once)
  // (Our own captures let go first: the site's comes next, if it's shared.)
  stopCaptures();
  promptBar.choose(current.id, choice, always, picks);
}

// Alt+Shift+A gives it the keyboard (it never takes it by itself): its
// first answer has it, Tab goes along them, Esc is "not now".
promptBar.onFocus(() =>
  /** @type {HTMLElement|null} */ (
    panel.querySelector('.choice.primary:not(:disabled), .device[tabindex="0"], .choice')
  )?.focus(),
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && current) {
    e.preventDefault();
    choose(current.close ? 'dismiss' : 'cancel');
  }
});

// Pressing it doesn't take the keyboard from the page.
document.addEventListener('mousedown', (e) => {
  if (/** @type {Element} */ (e.target).closest('button')) e.preventDefault();
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
