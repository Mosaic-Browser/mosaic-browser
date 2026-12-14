/**
 * @file
 * A sandbox's mark (modules/Sandboxes.sys.mjs), the same wherever it's
 * shown (the tab strip, the pane bars, the address bar, the new tab page's
 * saved splits): its kind's icon, a box for a sandbox, a mask for a private
 * tab, an onion for a private tab with Tor, and its number, in its colour.
 */
const SandboxMarks = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    sandbox: { outline: true, d: 'M8 1.75 13.75 5v6L8 14.25 2.25 11V5zM2.25 5 8 8.25 13.75 5M8 8.25v6' },
    // (Its eyes are holes in it.)
    private: {
      outline: false,
      d: 'M8 5C6.7 5 5.7 3.8 3.9 3.8 2.3 3.8 1 5 1 6.8c0 2.8 1.9 5.4 4.2 5.4 1.5 0 1.8-1.8 2.8-1.8s1.3 1.8 2.8 1.8c2.3 0 4.2-2.6 4.2-5.4 0-1.8-1.3-3-2.9-3C10.3 3.8 9.3 5 8 5zM3.1 7.2a1.9 1.4 0 1 0 3.8 0 1.9 1.4 0 1 0-3.8 0zm6 0a1.9 1.4 0 1 0 3.8 0 1.9 1.4 0 1 0-3.8 0z',
    },
    tor: {
      outline: true,
      d: 'M8 1.75v1.5M8 3.25c1.9 1.2 5 3.1 5 6.25a5 5 0 0 1-10 0c0-3.15 3.1-5.05 5-6.25zM8 6.25c1.2.8 2.75 1.85 2.75 3.25a2.75 2.75 0 0 1-5.5 0c0-1.4 1.55-2.45 2.75-3.25z',
    },
  };

  /**
   * A sandbox's kind: 'sandbox', 'private' or 'tor'.
   *
   * @param {{ private?: boolean, tor?: boolean }} sandbox
   * @returns {string}
   */
  const kindOf = (sandbox) => (sandbox.tor ? 'tor' : sandbox.private ? 'private' : 'sandbox');

  /**
   * The icon for a kind of sandbox ('sandbox', 'private', 'tor'; true for a
   * private tab's, false for a sandbox's).
   *
   * @param {string|boolean} kind one it doesn't know: a sandbox's
   * @returns {SVGElement}
   */
  function icon(kind) {
    const { outline, d } = ICONS[kind === true ? 'private' : kind === false ? 'sandbox' : kind] ?? ICONS.sandbox;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('sandbox-icon');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    if (outline) {
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.7');
      path.setAttribute('stroke-linejoin', 'round');
    } else {
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('fill-rule', 'evenodd');
    }
    svg.append(path);
    return svg;
  }

  /**
   * What it's called: "Sandbox 2", "Private 1", "Tor 3"; a kept sandbox
   * (`kept`), the name the user gave it.
   *
   * @param {{ number: number, private?: boolean, tor?: boolean, kept?: boolean,
   *   name?: string }} sandbox
   * @returns {string}
   */
  const label = (sandbox) =>
    sandbox.kept
      ? String(sandbox.name ?? '')
      : t('shell-sandbox-label', { kind: kindOf(sandbox), number: sandbox.number });

  /**
   * A tab's name for screen readers (the tab strip's, a pane bar's): its
   * title, its address if it has one, and its sandbox if it's in one.
   *
   * @param {string} title
   * @param {string|null|undefined} url '' or none: not said
   * @param {{ number: number, private?: boolean, tor?: boolean
   *   }|null|undefined} sandbox none: not in one
   * @returns {string}
   */
  function tabLabel(title, url, sandbox) {
    const named = url ? t('shell-tab-label-url', { title, url }) : title;
    if (sandbox?.kept) return t('shell-tab-label-kept', { label: named, name: label(sandbox) });
    return sandbox
      ? t('shell-tab-label-sandboxed', { label: named, kind: kindOf(sandbox), number: sandbox.number })
      : named;
  }

  /**
   * `el` showing `sandbox` ({ number, color, private }; a kept one: { name,
   * color, kept }): its icon, and its number (a kept one's first letter) or
   * (`named`) what it's called; its colour set on `colored` (`el` unless
   * said).
   *
   * @param {HTMLElement} el
   * @param {{ number: number, color: string, private?: boolean, tor?: boolean
   *   }} sandbox
   * @param {object} [options={}]
   * @param {HTMLElement} [options.colored=el]
   * @param {boolean} [options.named=false]
   */
  function show(el, sandbox, { colored = el, named = false } = {}) {
    colored.style.setProperty('--sandbox', sandbox.color);
    const kind = kindOf(sandbox);
    el.classList.toggle('private', Boolean(sandbox.private));
    el.classList.toggle('tor', kind === 'tor');
    // (A kept sandbox has no number: its name's first letter, where there's
    // no room for its name.)
    const text = named
      ? label(sandbox)
      : sandbox.kept
        ? ([...label(sandbox)][0] ?? '').toUpperCase()
        : String(sandbox.number);
    el.classList.toggle('kept', Boolean(sandbox.kept));
    const key = `${kind}:${sandbox.kept ? 'kept' : ''}:${text}`;
    if (el.dataset.mark === key) return;
    el.dataset.mark = key;
    const words = document.createElement('span');
    words.textContent = text;
    el.replaceChildren(icon(kind), words);
  }

  return { icon, label, tabLabel, show };
})();
