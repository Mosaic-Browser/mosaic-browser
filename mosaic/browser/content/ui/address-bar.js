// @ts-check
/**
 * @file
 * The address bar, as the window's toolbar (ui/shell.js) and each pane's bar
 * (ui/pane.js) have it:
 *  - the search engine's button at its start (its logo; a click lists the
 *    engines), which shows how safe the page's connection is instead while
 *    nothing's typed (a click tells more about the site);
 *  - the page's address with its host standing out, and buttons at its end
 *    for blocked pop-ups and the page's zoom;
 *  - suggestions as it's typed in (the browser finds and shows them), picked
 *    with the arrow keys; Esc and Enter;
 *  - what's typed staying when it's left (until Esc, or the page moving on),
 *    and what's entered until its page is there;
 *  - Clear; and the keyboard coming back to it.
 *
 * AddressBar.setup(api, options): `api` is the page's window.shell or
 * window.pane. Options:
 *  - state(): the page's state now (its `nav` and `engine`);
 *  - editKey(): what typing belongs to (the tab shown and its page), kept as
 *    `editedFor` while something's typed;
 *  - trail: px left between the address's text and the buttons at its end;
 *  - onTyping(typing): it got the keyboard (true) or lost it (false);
 *  - onEscape(wasEditing): Esc with nothing left to put away; the page's
 *    address is back in it (in place of what was typed, if wasEditing).
 * Returns the bar: `editing` (something's typed and left there), `editedFor`
 * and `typed` (what was typed, before a suggestion was picked), all for the
 * page to change too; renderEngine() and renderSite(), for each state.
 */
/**
 * A page's address bar, as AddressBar.setup hands it back: for the page to
 * change, and to draw again.
 *
 * @typedef {object} AddressBarHandle
 * @property {boolean} editing something's typed and left there
 * @property {*} editedFor what that belongs to (`editKey`'s), while it is
 * @property {string} typed what was typed, before a suggestion was picked
 * @property {{ key: string, text: string, loading: boolean }|null} pending
 *   what was entered, until its page is there: for which tab and page
 *   (`editKey`'s, as text), and whether that's started loading
 * @property {AddressCompletion|null} [completion] what the browser completed
 *   what's typed with, filled in after it
 * @property {boolean} [completing] what's typed can be completed (typed at
 *   the field's end)
 * @property {() => void} renderEngine the engine's button drawn for the state
 * @property {() => void} renderSite the page's site, and the buttons at the
 *   bar's end, drawn for the state
 */
/**
 * What sets a page's address bar to work (the toolbar's and each pane bar's):
 * `setup`.
 */
const AddressBar = {
  /**
   * The page's address bar set to work: its buttons, the page's site shown in
   * it, suggestions, completion, typing, Esc and Enter, all told to the browser
   * through `api`. Once, as the page loads.
   *
   * @param {ViewBridge} api the page's window.shell or window.pane
   * @param {object} options
   * @param {() => (AddressBarState|null)} options.state the page's state now
   *   (its `nav` and `engine`)
   * @param {() => *} options.editKey what typing belongs to (the tab shown and
   *   its page)
   * @param {number} options.trail px left between the address's text and the
   *   buttons at its end
   * @param {(typing: boolean) => void} [options.onTyping] it got the keyboard
   *   (true) or lost it (false)
   * @param {(wasEditing: boolean) => void} options.onEscape Esc with nothing
   *   left to put away
   * @returns {AddressBarHandle} the bar, for the page to change and to draw
   *   again
   */
  setup(api, { state, editKey, trail, onTyping = () => {}, onEscape }) {
    /**
     * The page's element with id `id`, as its HTML has it.
     *
     * @type {ElementById}
     */
    const $ = (id) => /** @type {*} */ (document.getElementById(id));
    const address = $('address');
    const form = $('address-form');
    const engineButton = $('engine');
    const engineLogo = /** @type {HTMLImageElement} */ (engineButton.querySelector('.logo'));
    const display = $('address-display');
    const popupsButton = $('popups-blocked');
    const zoomButton = $('zoom');
    const readerButton = $('reader');
    const translateButton = $('translate');
    const starButton = $('bookmark');
    const screenshotButton = $('address-screenshot');
    const sandboxChip = $('sandbox-chip');
    const end = $('address-end');
    const clearButton = $('clear-address');
    /**
     * Where `el` is in the page.
     *
     * @param {Element} el
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    /** @type {AddressBarHandle} */
    const bar = { editing: false, editedFor: null, typed: '', pending: null, renderEngine, renderSite };

    // ---- The engine (or site) button ----
    // Pressing it leaves the address bar the keyboard, and what's typed
    // carries on once an engine is chosen.
    engineButton.setAttribute('aria-label', t('shell-address-engine')); // (until it's known which: renderSite)
    engineLogo.addEventListener('error', () => engineButton.classList.add('no-logo'));
    engineButton.addEventListener('mousedown', (e) => e.preventDefault());
    engineButton.addEventListener('click', () => {
      if (form.classList.contains('site')) api.openSiteInfo(box(engineButton));
      else api.openEngineMenu(box(engineButton), bar.editing ? address.value : '');
    });

    /** The engine's button, for the state: its logo (the search glass until there's one). */
    function renderEngine() {
      const engine = state()?.engine;
      if (!engine) return;
      const icon = engine.icon ?? '';
      if (engineLogo.dataset.src === icon) return;
      engineLogo.dataset.src = icon;
      // (No logo until the browser has it ready to show: the search glass meanwhile.)
      engineButton.classList.toggle('no-logo', !icon);
      if (icon) engineLogo.src = icon;
      else engineLogo.removeAttribute('src');
    }

    // ---- The page's site, pop-ups, zoom ----
    // While the address bar isn't typed in, it shows the page's site ("site"
    // in the page's CSS): the engine button says how safe the connection is,
    // and the address is shown with its host standing out. Pop-ups the page
    // wasn't allowed to open get a button at the end, offering them; the
    // page's zoom, while it isn't 100%, another (zoom in, out and reset).
    for (const button of [popupsButton, zoomButton]) button.addEventListener('mousedown', (e) => e.preventDefault());
    popupsButton.addEventListener('click', () => api.openBlockedPopups(box(popupsButton)));
    zoomButton.addEventListener('click', () => api.openZoomMenu(box(zoomButton)));
    // Reader view's button, while the page can be read so (or is); and
    // translating's, while it's in another language than the user's (or
    // translated): its menu.
    for (const button of [readerButton, translateButton])
      button?.addEventListener('mousedown', (e) => e.preventDefault());
    readerButton?.addEventListener('click', () => api.toggleReader());
    translateButton?.addEventListener('click', () => api.openTranslateMenu(box(translateButton)));
    starButton?.addEventListener('mousedown', (e) => e.preventDefault());
    starButton?.addEventListener('click', () => api.bookmark(box(starButton)));
    // The screenshot button, if it's put here (window/tools.mjs): a screenshot
    // of the page; its menu moves it to the bar's buttons or takes it away.
    screenshotButton?.addEventListener('mousedown', (e) => e.preventDefault());
    screenshotButton?.addEventListener('click', () => api.takeScreenshot());
    screenshotButton?.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      api.screenshotMenu(box(screenshotButton));
    });

    /**
     * The page's site and the bar's buttons, for the state: how safe the
     * connection is, the address with its host standing out, what was entered
     * until its page is there, and the buttons at the end (pop-ups, the
     * sandbox, zoom, reader view, translation, the star, the screenshot).
     */
    function renderSite() {
      const nav = state()?.nav;
      // What was entered stays (not the old page's site) until the page
      // moves on: to another address, or it stops loading without.
      const pending = bar.pending;
      if (pending && (bar.editing || JSON.stringify(editKey()) !== pending.key || (pending.loading && !nav?.loading))) {
        bar.pending = null;
        if (!bar.editing && !address.matches(':focus')) address.value = nav?.url ?? '';
      } else if (pending) {
        if (nav?.loading) pending.loading = true;
        if (!address.matches(':focus')) address.value = pending.text;
      }
      const security = !bar.editing && !bar.pending && !address.matches(':focus') ? nav?.security : null;
      form.classList.toggle('site', Boolean(security));
      if (security) {
        form.dataset.security = security;
        engineButton.querySelector('.site-label').textContent = t(
          security === 'dangerous' ? 'shell-address-dangerous' : 'shell-address-not-secure',
        );
        const { host, rest } = splitAddress(nav.url);
        display.dataset.host = host;
        display.dataset.site = nav.site ?? '';
        display.dataset.rest = rest;
        engineButton.dataset.tip = t('shell-address-site-info');
        // (Its name says what it shows, too: "Not secure", "Dangerous".)
        /** @type {Record<string, string>} */
        const named = {
          secure: 'shell-address-site-secure',
          onion: 'shell-address-site-onion',
          insecure: 'shell-address-site-not-secure',
          dangerous: 'shell-address-site-dangerous',
        };
        engineButton.setAttribute('aria-label', t(named[security] ?? 'shell-address-site-info'));
      } else if (state()?.engine) {
        engineButton.dataset.tip = t('shell-address-search-with', { engine: state().engine.name });
        engineButton.setAttribute('aria-label', t('shell-address-engine-named', { engine: state().engine.name }));
      }
      const blocked = nav?.blockedPopups ?? 0;
      popupsButton.hidden = !blocked;
      popupsButton.dataset.tip = t('shell-address-popups-tip', { count: blocked });
      // The page's sandbox, if it's in one: plain at all times, so it's
      // known which sign-ins it has.
      const sandbox = nav?.sandbox ?? null;
      sandboxChip.hidden = !sandbox;
      if (sandbox) {
        const name = SandboxMarks.label(sandbox);
        SandboxMarks.show(sandboxChip, sandbox, { named: true });
        sandboxChip.dataset.tip = t(
          sandbox.kept
            ? 'shell-address-kept-tip'
            : sandbox.tor
              ? 'shell-address-sandbox-tor-tip'
              : 'shell-address-sandbox-tip',
          { sandbox: name },
        );
      }
      const zoom = nav?.zoom ?? 100;
      zoomButton.hidden = zoom === 100;
      zoomButton.querySelector('.label').textContent = t('shell-percent', { value: zoom });
      zoomButton.dataset.tip = t('shell-address-zoom-tip', { zoom });
      zoomButton.setAttribute('aria-label', t('shell-address-zoom-label', { zoom }));
      if (readerButton) {
        const reader = bar.editing || bar.pending ? null : (nav?.reader ?? null);
        readerButton.hidden = !reader;
        readerButton.classList.toggle('on', reader === 'on');
        readerButton.dataset.tip = t(reader === 'on' ? 'shell-address-reader-close' : 'shell-address-reader');
        readerButton.setAttribute('aria-label', readerButton.dataset.tip);
      }
      if (translateButton) {
        const translate = bar.editing || bar.pending ? null : (nav?.translate ?? null);
        translateButton.hidden = !translate;
        translateButton.classList.toggle('on', Boolean(translate?.translated));
        translateButton.dataset.tip = translate
          ? t(translate.translated ? 'shell-address-translated' : 'shell-address-translate-from', {
              language: translate.fromName,
            })
          : '';
        translateButton.setAttribute('aria-label', translateButton.dataset.tip || t('shell-address-translate'));
      }
      // The star: for a page that can be bookmarked, filled once it is; not
      // while something's typed.
      if (starButton) {
        const bookmarked = nav?.bookmarked ?? null;
        starButton.hidden = bookmarked === null || bar.editing || Boolean(bar.pending);
        starButton.classList.toggle('on', bookmarked === true);
        starButton.dataset.tip = t(bookmarked ? 'shell-address-bookmark-edit' : 'shell-address-bookmark');
        starButton.setAttribute('aria-label', starButton.dataset.tip);
      }
      // The screenshot button, put here: not while something's typed.
      if (screenshotButton) {
        screenshotButton.hidden = state()?.screenshotButton !== 'address' || bar.editing || Boolean(bar.pending);
        screenshotButton.dataset.tip = t('shell-screenshot');
        screenshotButton.setAttribute('aria-label', screenshotButton.dataset.tip);
      }
      // The text ends before those (and Clear), and starts just after the
      // engine (or site) button (at the field's right end, in a
      // right-to-left language).
      form.style.setProperty('--trail', end.offsetWidth ? `${trail + end.offsetWidth + 4}px` : '');
      const lead =
        document.dir === 'rtl'
          ? form.clientWidth - engineButton.offsetLeft
          : engineButton.offsetLeft + engineButton.offsetWidth;
      form.style.setProperty('--lead', `${lead + 2}px`);
      fitHost(); // (with the room that leaves)
    }

    /**
     * A host too long for the address bar loses its start, not its end (as
     * in Chrome): the end is the site it's really on, which a look-alike
     * start ("accounts.google.com.something-else...") mustn't push out of
     * sight. The rest of the address goes then.
     */
    function fitHost() {
      const hostEl = /** @type {HTMLElement} */ (display.querySelector('.host'));
      const restEl = /** @type {HTMLElement} */ (display.querySelector('.rest'));
      const host = display.dataset.host ?? '';
      hostEl.textContent = host;
      restEl.textContent = display.dataset.rest ?? '';
      if (!form.classList.contains('site')) return;
      const style = getComputedStyle(display);
      const room = display.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (room <= 0 || hostEl.offsetWidth <= room) return;
      restEl.textContent = '';
      // Whole labels go from its start, never part of one, and never any of
      // its site (its registrable domain: "…paypal.com" is never shown for
      // secure-paypal.com, nor "…com" for anything). Where even that's too
      // long, the site from its start, cut at its end by the room there is.
      const { labels, site } = hostParts(host, display.dataset.site ?? '');
      for (let i = 1; i <= labels.length; i++) {
        hostEl.textContent = `…${[...labels.slice(i), site].join('.')}`;
        if (hostEl.offsetWidth <= room) return;
      }
      hostEl.textContent = site;
    }

    /**
     * `host` (as shown, its port too) as the labels before its site and the
     * site itself (with the port); no site known (an IP address, a single
     * name): the whole of it is the site.
     *
     * @param {string} host
     * @param {string} site its registrable domain; '': not known
     * @returns {{ labels: string[], site: string }}
     */
    function hostParts(host, site) {
      const colon = host.lastIndexOf(':');
      const port = colon > host.lastIndexOf(']') && colon !== -1 ? host.slice(colon) : '';
      const name = port ? host.slice(0, -port.length) : host;
      if (!site || (name !== site && !name.endsWith(`.${site}`))) return { labels: [], site: host };
      const before = name === site ? '' : name.slice(0, -site.length - 1);
      return { labels: before ? before.split('.') : [], site: site + port };
    }
    new ResizeObserver(() => fitHost()).observe(display);

    const MAX_SHOWN = 512;
    /**
     * An address as the site shows it: its host (without "www.", and as the
     * address really has it, so a look-alike's shows as such) and the rest
     * (none for just "/"). Not on the web: all of it, from its start (its
     * scheme), as the rest is, and cut at its end: its end is anything a page
     * made it ("data:...#accounts.google.com"), not a site. (No more than
     * could be shown, MAX_SHOWN: one could be megabytes.)
     *
     * @param {string} url
     * @returns {{ host: string, rest: string }}
     */
    function splitAddress(url) {
      try {
        const u = new URL(url);
        if (u.protocol === 'https:' || u.protocol === 'http:') {
          return {
            host: u.host.replace(/^www\./, ''),
            rest: `${u.pathname === '/' ? '' : u.pathname}${u.search}${u.hash}`.slice(0, MAX_SHOWN),
          };
        }
      } catch {}
      return { host: '', rest: String(url ?? '').slice(0, MAX_SHOWN) };
    }

    // ---- Suggestions ----
    // The browser finds and shows them; the arrow keys pick among them here,
    // filling the address bar with the one picked, and Enter goes there. The
    // first (picked to begin with) is what was typed. While they're up, the
    // address bar is joined to them: it grows down into their panel
    // ("suggesting" in the page's CSS). When they go, it stays joined while
    // the panel shrinks back into it (unless they just went, `instant`).
    const UNJOIN = 140; // ms into the panel's 180ms shrink (ui/suggest.css)
    /** @type {Suggestion[]} */
    let suggestions = []; // as shown now ([] while none are)
    let picked = 0;
    /** @type {number|null} */
    let unjoinTimer = null;
    // For screen readers: the list is in a view of its own (ui/suggest.*),
    // so the one picked is said from here.
    address.setAttribute('role', 'combobox');
    address.setAttribute('aria-autocomplete', 'list');
    address.setAttribute('aria-haspopup', 'listbox');
    address.setAttribute('aria-expanded', 'false');
    const spoken = document.createElement('div');
    spoken.className = 'visually-hidden';
    spoken.setAttribute('aria-live', 'polite');
    document.body.append(spoken);
    api.onSuggestions((items, instant) => {
      suggestions = items;
      picked = 0;
      address.setAttribute('aria-expanded', String(items.length > 0));
      clearTimeout(unjoinTimer);
      if (items.length) form.classList.add('suggesting');
      else if (instant) form.classList.remove('suggesting');
      else unjoinTimer = setTimeout(() => form.classList.remove('suggesting'), UNJOIN);
    });

    // A key typed with nothing to type it in (a button has the keyboard,
    // after it was clicked) goes to the browser, which puts it in the
    // address bar if a new tab page is showing, as typing on that page does.
    // Not shortcuts, nor Space on a button (which presses it).
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.isComposing || e.key.length !== 1) return;
      if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState('AltGraph')) return;
      if (/** @type {Element} */ (e.target).closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === ' ' && /** @type {Element} */ (e.target).closest?.('button')) return;
      e.preventDefault();
      api.typeIntoHome(e.key);
    });

    // Text typed on the new tab page carries on here, in place of what's
    // there at first, and after what's typed since. With `replace`, it's all
    // the address bar holds (what was typed before the engine menu).
    api.onFocusAddress((typed, replace) => {
      if (!typed || replace || document.activeElement !== address) {
        address.focus();
        address.select();
      }
      if (restored) settleFocus(); // (the browser gave it the keyboard: it's for typing)
      if (!typed) return;
      address.setRangeText(typed, address.selectionStart, address.selectionEnd, 'end');
      address.dispatchEvent(new Event('input'));
    });

    // ---- Clear ----
    // (There while the address bar has text.) It empties it, ready to type
    // in, and pressing it doesn't take the keyboard from the address bar.
    clearButton.addEventListener('mousedown', (e) => e.preventDefault());
    clearButton.addEventListener('click', () => {
      bar.editing = true; // (or the page's address would come straight back)
      bar.editedFor = editKey();
      bar.typed = '';
      bar.completion = null;
      address.value = '';
      address.focus();
      renderSite();
      api.suggest('');
    });

    // ---- The keyboard coming back ----
    // The bar getting the keyboard back (a press on it while the page had
    // it, or the window coming back to the front) hands it to the address
    // bar, which had it last: the browser's doing, not the user's. Until it's
    // clear what brought it back, the address bar stays as it was (showing
    // the site): a press on the address bar itself is a click into it; a
    // press anywhere else (the site button, Reload...) takes it away again,
    // as that press isn't about typing. Without a press, it's kept.
    const RESTORED_WAIT = 150; // ms for the press that brought the keyboard back to arrive
    let regaining = false; // (the window's focus comes just before the address bar's)
    /** @type {number|null} */
    let restored = null; // timer while it's not yet clear
    window.addEventListener('focus', () => {
      regaining = true;
      setTimeout(() => {
        regaining = false;
      }, 0);
    });
    document.addEventListener(
      'mousedown',
      (e) => {
        if (!restored) return;
        if (e.target !== address) {
          clearTimeout(restored);
          restored = null;
          form.classList.remove('restoring');
          return address.blur();
        }
        // A click into it: all of it selected, as on any click into it; or,
        // with something typed in it (left there), the caret goes where it's
        // clicked.
        if (!bar.editing) e.preventDefault();
        settleFocus();
      },
      true,
    );

    // ---- The window left, and back ----
    // The window going behind another (another app in front, Win+D) takes
    // the keyboard from the address bar too, but that isn't leaving it: what's
    // typed, the caret and the selection stay as they are, and it's still
    // being typed in (a pane's bar stays out). When the window comes back,
    // Firefox gives the address bar the keyboard again, and it carries on.
    let away = false; // left so, the keyboard still its own
    /**
     * Whether the window has lost the keyboard to another app (not just this
     * page to another part of the window).
     *
     * @returns {boolean}
     */
    function windowLeft() {
      try {
        return !(window.browsingContext?.topChromeWindow ?? window.top).document.hasFocus();
      } catch {
        return false;
      }
    }

    /**
     * The address bar has the keyboard to type with: all of it selected,
     * unless something typed was left in it. (Not text carried on from the
     * new tab page: its focus can come after it.)
     */
    function settleFocus() {
      form.classList.remove('restoring');
      clearTimeout(restored);
      restored = null;
      onTyping(true);
      if (!bar.editing) address.select();
      renderSite();
    }
    address.addEventListener('focus', () => {
      // (Back from the window being left: as it was.)
      if (away) {
        away = false;
        form.classList.remove('restoring');
        clearTimeout(restored);
        restored = null;
        onTyping(true);
        renderSite();
        return;
      }
      if (regaining) {
        form.classList.add('restoring'); // (no caret until it's clear where it goes)
        restored = setTimeout(settleFocus, RESTORED_WAIT);
      } else settleFocus();
    });

    // ---- Typing, leaving, Esc, Enter ----
    // What's typed is completed as it's typed (the browser says with what:
    // the site visited most that starts so, or a page of it): the rest of
    // it filled in after the caret, selected, so the next letter typed
    // takes its place, Backspace takes it away, and Enter goes there
    // (`bar.completion`: { typed, value, url }). Only for text typed at the
    // field's end: not as it's deleted, pasted, or put together by an input
    // method, nor with the caret anywhere else.
    /**
     * Whether what was just typed (`e`: the field's input) can be completed:
     * text typed at the field's end.
     *
     * @param {Event & Partial<InputEvent>} e
     * @returns {boolean}
     */
    const completable = (e) =>
      !e.isComposing &&
      // (No kind said: typed on the new tab page, and carried on here.)
      (e.inputType === 'insertText' || e.inputType === undefined) &&
      address.selectionStart === address.value.length &&
      address.selectionEnd === address.value.length;
    /**
     * Whether `completion` completes `typed`: it starts so, and goes on.
     *
     * @param {AddressCompletion|null|undefined} completion
     * @param {string} typed
     * @returns {boolean}
     */
    const fits = (completion, typed) =>
      Boolean(completion?.value) &&
      completion.value.length > typed.length &&
      completion.value.toLowerCase().startsWith(typed.toLowerCase());
    /**
     * The rest of `completion` filled in after `typed`, selected.
     *
     * @param {string} typed
     * @param {AddressCompletion} completion
     */
    function fillIn(typed, completion) {
      address.value = typed + completion.value.slice(typed.length);
      address.setSelectionRange(typed.length, address.value.length);
    }
    api.onCompletion?.((completion) => {
      // (For what's typed now, still at the field's end, or it's come too late.)
      if (!completion || completion.typed !== bar.typed || document.activeElement !== address || !bar.completing)
        return;
      const filled = bar.completion && address.value !== bar.typed;
      if (!fits(completion, bar.typed)) {
        // (Nothing, where one from before was filled in meanwhile: taken out.)
        if (filled && address.selectionEnd === address.value.length && address.selectionStart === bar.typed.length) {
          address.value = bar.typed;
        }
        bar.completion = null;
        return;
      }
      if (!filled && (address.value !== bar.typed || address.selectionStart !== address.value.length)) return;
      bar.completion = completion;
      fillIn(bar.typed, completion);
    });
    address.addEventListener('input', (e) => {
      bar.editing = true;
      bar.editedFor = editKey();
      bar.typed = address.value;
      bar.completing = completable(e);
      // (The one from before, if it still starts so: at once, so the rest
      // doesn't flicker away and back while the browser's asked again.)
      if (bar.completing && fits(bar.completion, bar.typed)) fillIn(bar.typed, bar.completion);
      else bar.completion = null;
      renderSite();
      api.suggest(bar.typed, box(address), bar.completing);
    });
    // What's typed stays when the address bar is left, as in Chrome (only
    // the selection goes), until Esc or the page moving on (the page sees
    // to that).
    address.addEventListener('blur', () => {
      // (The window gone behind another: the address bar isn't left, see above.)
      if (windowLeft()) {
        away = true;
        return;
      }
      away = false;
      onTyping(false);
      if (!bar.editing) address.value = state()?.nav?.url ?? '';
      address.setSelectionRange(0, 0);
      renderSite();
      api.suggest('');
    });
    address.addEventListener('keydown', (e) => {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && suggestions.length) {
        e.preventDefault();
        picked = (picked + (e.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length;
        bar.completion = null; // (one picked, or back to what was typed, as typed)
        address.value = picked === 0 ? bar.typed : suggestions[picked].text;
        api.suggestSelect(picked);
        const said = t('shell-suggest-picked', { title: suggestions[picked].title, kind: suggestions[picked].kind });
        spoken.textContent = '';
        setTimeout(() => (spoken.textContent = said), 50); // (said again even if it's the same)
        return;
      }
      if (e.key !== 'Escape') return;
      // Esc puts the suggestions away (keeping what was typed); then it goes
      // back to the page's address.
      if (suggestions.length) {
        bar.completion = null;
        address.value = bar.typed;
        api.suggest('');
        return;
      }
      const wasEditing = bar.editing;
      bar.editing = false;
      bar.pending = null;
      address.value = state()?.nav?.url ?? '';
      onEscape(wasEditing);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!address.value.trim()) return;
      bar.editing = false;
      // (Not a magnet link: it only asks about the torrent, the page stays.)
      bar.pending = /^\s*magnet:\?/i.test(address.value)
        ? null
        : { key: JSON.stringify(editKey()), text: address.value, loading: false }; // (renderSite)
      // (What was typed, completed, and left so: where the completion goes,
      // its own address ("https://www." and all), not the field's text read again.)
      const completed =
        fits(bar.completion, bar.typed) && address.value === bar.typed + bar.completion.value.slice(bar.typed.length)
          ? bar.completion.url
          : null;
      bar.completion = null;
      api.navigate(completed || address.value);
    });

    return bar;
  },
};
