// @ts-check
/**
 * @file
 * A tab's media controls, as the media list under the media button (ui/menu.js)
 * and the sidebar's Media panel (ui/sidebar.js) draw them: its artwork (or its
 * site's icon), what's playing and where, a click on that going to its tab;
 * then previous, back 10 seconds (smaller), play or pause, forward 10
 * seconds (smaller), next (previous and next only where its page handles
 * them; back and forward on any player), and its volume, with its mute
 * button. Styled by media.css. Its text: shell.ftl.
 *
 * Each row is made once for a tab (make) and kept up to date as what it plays
 * changes (update), so a slider that's being dragged, or a button with the
 * keyboard on it, isn't lost to the redraw.
 */
/**
 * What draws a tab's media controls: `make` and `update`.
 */
const MediaRows = (() => {
  const SEEK = 10; // s: how far back and forward go (keep in sync with Media.sys.mjs, and the 10 in their icons)
  /**
   * An icon, as HTML: an svg of `paths`.
   *
   * @param {string} paths what's inside the svg (one of GLYPHS)
   * @returns {string}
   */
  const svg = (paths) => `<svg viewBox="0 0 16 16" aria-hidden="true">${paths}</svg>`;
  /** @type {Record<string, string>} */
  const GLYPHS = {
    previous: '<path d="M4 3.5v9"/><path d="M12.5 3.5 6.5 8l6 4.5z"/>',
    next: '<path d="M12 3.5v9"/><path d="M3.5 3.5 9.5 8l-6 4.5z"/>',
    play: '<path d="M5 3.25v9.5L12.5 8z"/>',
    // (A turn back, or on, round the seconds it goes: SEEK.)
    back: '<path d="M3.2 6.2A5.25 5.25 0 1 1 3.4 10.6"/><path d="M2.75 2.75v3.75H6.5"/><text x="8.1" y="10.15" text-anchor="middle" font-size="5.2" font-weight="700" fill="currentColor" stroke="none">10</text>',
    forward:
      '<path d="M12.8 6.2A5.25 5.25 0 1 0 12.6 10.6"/><path d="M13.25 2.75v3.75H9.5"/><text x="7.9" y="10.15" text-anchor="middle" font-size="5.2" font-weight="700" fill="currentColor" stroke="none">10</text>',
    pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
    note: '<path d="M6 12V3.75l7-1.5v8.25"/><circle cx="4.25" cy="12" r="1.75"/><circle cx="11.25" cy="10.5" r="1.75"/>',
    muted: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6l3.5 4M14.5 6L11 10"/>',
    low: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6"/>',
    high: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6M12.8 4.4a5 5 0 0 1 0 7.2"/>',
  };

  /**
   * The line under what's playing: who (its artist), the site, and the window,
   * if it's another.
   *
   * @param {MediaRow} s a tab's media, as the window lists it
   * @returns {string}
   */
  const detailOf = (s) => [s.artist, s.site, s.elsewhere ? t('shell-media-elsewhere') : ''].filter(Boolean).join(' · ');

  /**
   * A button of the row's own: `action` sent when it's pressed.
   *
   * @param {string} className
   * @param {string} action
   * @param {(action: string, value?: number) => void} send
   * @returns {HTMLButtonElement}
   */
  function button(className, action, send) {
    const b = document.createElement('button');
    b.className = className;
    b.dataset.action = action;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      send(b.dataset.action);
    });
    return b;
  }

  /**
   * A new row for a tab's media, drawn as `s` has it.
   *
   * @param {MediaRow} s
   * @param {(action: string, value?: number) => void} send what was done:
   *   'show', 'play', 'pause', 'previous', 'next', 'back', 'forward' (SEEK
   *   seconds), 'mute', or 'volume' with its level (0 to 1)
   * @returns {HTMLElement}
   */
  function make(s, send) {
    const row = document.createElement('div');
    row.className = 'media';
    row.dataset.key = s.key;
    // (Built, not written as HTML: the browser's own pages' innerHTML leaves
    // form controls out, buttons and sliders among them.)
    const main = document.createElement('button');
    main.className = 'item media-main';
    main.innerHTML = `<span class="art"></span><span class="text"><span class="title" dir="auto"></span><span class="detail"></span></span>`;
    main.addEventListener('click', () => send('show'));
    const controls = document.createElement('div');
    controls.className = 'media-controls';
    const previous = button('control previous', 'previous', send);
    previous.innerHTML = svg(GLYPHS.previous);
    // (Back and forward a few seconds: smaller, either side of play.)
    const back = button('control seek back', 'back', send);
    back.innerHTML = svg(GLYPHS.back);
    const toggle = button('control toggle', 'play', send);
    const forward = button('control seek forward', 'forward', send);
    forward.innerHTML = svg(GLYPHS.forward);
    const next = button('control next', 'next', send);
    next.innerHTML = svg(GLYPHS.next);
    const mute = button('control mute', 'mute', send);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '1';
    slider.setAttribute('aria-label', t('shell-menu-volume'));
    slider.addEventListener('input', () => {
      showLevel(row, Number(slider.value), row.classList.contains('muted'));
      send('volume', Number(slider.value) / 100);
    });
    slider.addEventListener('click', (e) => e.stopPropagation());
    const level = document.createElement('span');
    level.className = 'level';
    controls.append(previous, back, toggle, forward, next, mute, slider, level);
    row.append(main, controls);
    update(row, s);
    return row;
  }

  /**
   * `row` drawn again as `s` has it now: its text, its picture, which buttons
   * it has and which way play goes, and its volume (not while its slider has
   * the keyboard or is being dragged, unless it's elsewhere now).
   *
   * @param {HTMLElement} row as make made it
   * @param {MediaRow} s as make takes it
   */
  function update(row, s) {
    const main = /** @type {HTMLElement} */ (row.querySelector('.media-main'));
    row.classList.toggle('playing', s.state === 'playing');
    row.classList.toggle('no-player', s.state === 'none');
    main.querySelector('.title').textContent = s.title;
    main.querySelector('.detail').textContent = detailOf(s);
    main.title = t('shell-media-show');
    const art = /** @type {HTMLElement} */ (main.querySelector('.art'));
    const picture = s.artwork || s.icon || '';
    if (art.dataset.src !== picture) {
      art.dataset.src = picture;
      art.classList.toggle('artwork', Boolean(s.artwork));
      if (picture) {
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.addEventListener(
          'error',
          () => img.replaceWith(Object.assign(document.createElement('span'), { innerHTML: svg(GLYPHS.note) })),
          { once: true },
        );
        img.src = picture;
        art.replaceChildren(img);
      } else art.innerHTML = svg(GLYPHS.note);
    }
    /** @type {Partial<MediaRow["keys"]>} */
    const keys = s.keys ?? {};
    /**
     * A button named by `id`'s text: its tooltip, and what a screen reader says.
     *
     * @param {HTMLElement} el
     * @param {string} id a message's (shell.ftl)
     * @param {Record<string, *>} [args]
     */
    const label = (el, id, args) => {
      el.title = t(id, args);
      el.setAttribute('aria-label', el.title);
    };
    const previous = /** @type {HTMLElement} */ (row.querySelector('.previous'));
    const next = /** @type {HTMLElement} */ (row.querySelector('.next'));
    const back = /** @type {HTMLElement} */ (row.querySelector('.back'));
    const forward = /** @type {HTMLElement} */ (row.querySelector('.forward'));
    previous.hidden = !keys.previous;
    next.hidden = !keys.next;
    back.hidden = !keys.back || s.state === 'none';
    forward.hidden = !keys.forward || s.state === 'none';
    label(previous, 'shell-media-previous');
    label(next, 'shell-media-next');
    label(back, 'shell-media-back', { seconds: SEEK });
    label(forward, 'shell-media-forward', { seconds: SEEK });
    const toggle = /** @type {HTMLElement} */ (row.querySelector('.toggle'));
    toggle.hidden = s.state === 'none';
    const playing = s.state === 'playing';
    const action = playing ? 'pause' : 'play';
    if (toggle.dataset.action !== action || !toggle.firstChild) {
      toggle.dataset.action = action;
      toggle.innerHTML = svg(playing ? GLYPHS.pause : GLYPHS.play);
    }
    label(toggle, playing ? 'shell-media-pause' : 'shell-media-play');
    const slider = row.querySelector('input');
    const level = Math.round((s.volume ?? 1) * 100);
    if (document.activeElement !== slider && !slider.matches(':active')) slider.value = String(level);
    showLevel(row, Number(slider.value), Boolean(s.muted));
  }

  /**
   * A row's volume showing `level`: its slider's fill, the percentage, and its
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
    const mute = /** @type {HTMLElement} */ (row.querySelector('.mute'));
    const glyph = muted || level === 0 ? 'muted' : level < 50 ? 'low' : 'high';
    if (mute.dataset.glyph !== glyph) {
      mute.dataset.glyph = glyph;
      mute.innerHTML = svg(GLYPHS[glyph]);
    }
    mute.setAttribute('aria-label', t(muted ? 'shell-tab-unmute' : 'shell-tab-mute'));
    mute.title = mute.getAttribute('aria-label');
  }

  return { make, update, GLYPHS };
})();
