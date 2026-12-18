// @ts-check
/**
 * @file
 * Shields in the page itself: the scripts that defuse its ads (scriptlets) and styles
 * hiding them, and then, as the page fills in, styles for the ads its
 * classes and ids give away, and what procedural filters pick out (by its
 * text, :has-text(), and the like: found here). What goes in is worked out by the browser
 * (Shields.sys.mjs, through MosaicShieldsParent); a site's own, once it's
 * been worked out, is shared with pages' processes, so its next pages get it
 * at once, before any of their scripts run; a page without it waits for it,
 * its parser held (holdParser). And blocking an element on the
 * page: the picker (Picker), over it.
 */

const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");
const { setTimeout, clearTimeout } = ChromeUtils.importESModule("resource://gre/modules/Timer.sys.mjs");

// (Where Shields.sys.mjs shares each site's kept cosmetics, SHARED_KEY:hostname,
// the lists' generic styles, and the sites shields are down for.)
const SHEETS_KEPT = 64; // styles turned into sheets kept (sheetFor), the oldest let go

// The lists' styles (`selector, selector, ... { declarations }`) as a sheet
// to load, each selector a rule of its own: a list's one broken selector
// (`.a##.b`, say) would otherwise make the whole rule, and every other
// selector in it, be thrown away (one did, on adblock-tester.com: its ad
// boxes weren't hidden). An @ rule is kept whole. (Kept, as the same styles
// come again for each page.)
const sheets = new Map();
/**
 * The lists' styles (`selector, selector, ... { declarations }`) as a sheet to
 * load, each selector a rule of its own (oneRuleEach). Kept, as the same styles
 * come again for each page: the same address for the same styles.
 *
 * @param {string} styles CSS
 * @returns {string} the sheet's data: address
 */
function sheetFor(styles) {
  let sheet = sheets.get(styles);
  if (sheet) {
    sheets.delete(styles);
  } else {
    sheet = `data:text/css;charset=utf-8,${encodeURIComponent(oneRuleEach(styles))}`;
    if (sheets.size >= SHEETS_KEPT) sheets.delete(sheets.keys().next().value);
  }
  sheets.set(styles, sheet);
  return sheet;
}

/**
 * `css` with each selector a rule of its own (`a, b { ... }` as one rule for
 * `a` and one for `b`), so that one broken selector loses only its own rule.
 * An @ rule is kept whole.
 *
 * @param {string} css
 * @returns {string}
 */
function oneRuleEach(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = topLevel(css, i, "{");
    if (open === -1) break;
    const close = matching(css, open);
    const head = css.slice(i, open).trim();
    const body = css.slice(open + 1, close);
    if (head.startsWith("@")) out.push(`${head} {${body}}`);
    else for (const selector of splitSelectors(head)) out.push(`${selector} {${body}}`);
    i = close + 1;
  }
  return out.join("\n");
}

/**
 * Where `char` next is at the top level from `from` (not in brackets,
 * parentheses or quotes); -1 if nowhere.
 *
 * @param {string} text
 * @param {number} from where to look from
 * @param {string} char one character
 * @returns {number}
 */
function topLevel(text, from, char) {
  let depth = 0;
  let quote = "";
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "\\") i++;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
    else if (c === char && depth === 0) return i;
  }
  return -1;
}

/**
 * The `}` closing the `{` at `open` (nested ones counted, quotes skipped).
 *
 * @param {string} text
 * @param {number} open
 * @returns {number} the text's length if it's never closed
 */
function matching(text, open) {
  let depth = 0;
  let quote = "";
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  return text.length;
}

/**
 * The selectors of a selector list: `list` split at its top-level commas (not
 * those in brackets, parentheses or quotes), empty ones left out.
 *
 * @param {string} list
 * @returns {string[]}
 */
function splitSelectors(list) {
  const selectors = [];
  let from = 0;
  for (let at = topLevel(list, 0, ","); at !== -1; at = topLevel(list, from, ",")) {
    selectors.push(list.slice(from, at).trim());
    from = at + 1;
  }
  selectors.push(list.slice(from).trim());
  return selectors.filter(Boolean);
}

const SCRIPTS_KEPT = 256; // scriptlets compiled (compiledScript) kept, the oldest let go
const HOLD_MOST = 1000; // ms, at most, a page's parser is held for its scriptlets (holdParser)

// Each scriptlet compiled, as Firefox compiles an extension's script for a
// page's own world: from its code (a data: address), named as Firefox names
// those ("<anonymous code>", in an error's stack, not the code). Kept, as the
// same ones come again for each page.
const scriptsCompiled = new Map();
/**
 * A scriptlet compiled, or being compiled: `script` once it is (null if it
 * can't be), and `ready` settling then. Each in a function of its own, as
 * uBlock Origin runs them.
 *
 * @param {string} code the scriptlet's
 * @returns {{ script: PrecompiledScript|null|undefined, ready: Promise<void> }}
 */
function compiledScript(code) {
  let compiled = scriptsCompiled.get(code);
  if (compiled) {
    scriptsCompiled.delete(code);
  } else {
    compiled = { script: undefined };
    compiled.ready = ChromeUtils.compileScript(
      `data:text/javascript,${encodeURIComponent(`(function () {\n${code}\n})();`)}`,
      { filename: "<anonymous code>" },
    ).then(
      (script) => {
        compiled.script = script;
      },
      () => {
        compiled.script = null;
      },
    );
    if (scriptsCompiled.size >= SCRIPTS_KEPT) scriptsCompiled.delete(scriptsCompiled.keys().next().value);
  }
  scriptsCompiled.set(code, compiled);
  return compiled;
}

const SHARED_KEY = "mosaic:cosmetics";
const BASE_KEY = "mosaic:cosmetics-base";
const FARBLING_KEY = "mosaic:farbling";
const MAX_TOKENS = 20000; // classes, ids and links seen in one page, after which it's left alone
const DOM_EVERY = 150; // ms
const DOM_IDLE = 40; // looks at the page as it changes that find nothing new, after which it's looked at less often
const DOM_SLOW = 2000; // ms between looks after that
// How often, at most, procedural filters look at a page again as it changes
// (ms): at least ten times as long as they last took, up to the most.
const PROCEDURAL_EVERY = 200;
const PROCEDURAL_MOST = 2000;
const MOST_OUTLINED = 50; // elements outlined at once, of those a selector picks out
const ACCENT = "#3b82f6";
// (Frames, while the picker's over the page: the pointer and clicks kept
// from them, a frame of another site's (an ad, mostly) being out of reach
// otherwise, and found by where they are: Picker.elementAt.)
const FRAMES = "iframe, frame, embed, object";
const FRAMES_STYLE = `data:text/css;charset=utf-8,${encodeURIComponent(`${FRAMES} { pointer-events: none !important; }`)}`;
// (Events the page doesn't hear of while the picker's over it.)
const PICKER_EVENTS = [
  "click",
  "dblclick",
  "auxclick",
  "contextmenu",
  "mousedown",
  "mouseup",
  "mousemove",
  "mouseover",
  "mouseout",
  "pointerdown",
  "pointerup",
  "pointermove",
  "pointerover",
  "pointerout",
  "wheel",
  "keydown",
  "keypress",
  "keyup",
];
const PICKER_STYLE = `
  .box { position: fixed; pointer-events: none; box-sizing: border-box; border: 2px solid ${ACCENT}; background: color-mix(in srgb, ${ACCENT} 18%, transparent); border-radius: 2px; }
  .box.other { border-style: dashed; background: color-mix(in srgb, ${ACCENT} 8%, transparent); }
  .panel { position: fixed; inset-inline-end: 16px; bottom: 16px; width: 340px; box-sizing: border-box; padding: 14px 16px; border-radius: 10px;
    background: #202124; color: #f1f3f4; box-shadow: 0 8px 28px rgb(0 0 0 / 0.35); pointer-events: auto;
    font: 13px/1.4 system-ui, "Segoe UI", sans-serif; text-align: start; cursor: default; }
  .panel.moved { inset-inline-end: auto; inset-inline-start: 16px; }
  .title { font-weight: 600; font-size: 14px; margin-bottom: 6px; }
  .selector { direction: ltr; unicode-bidi: isolate; text-align: match-parent; font: 12px/1.4 ui-monospace, Consolas, monospace; color: #c6dafc; word-break: break-all; max-height: 4.2em; overflow: hidden; }
  .count, .hint { color: #bdc1c6; margin-top: 4px; }
  .buttons { display: flex; gap: 8px; margin-top: 12px; }
  .gap { flex: 1; }
  button { font: inherit; padding: 5px 12px; border-radius: 6px; border: 1px solid #5f6368; background: #303134; color: inherit; cursor: pointer; }
  button:hover:not(.off) { background: #3c4043; }
  button.off { opacity: 0.45; cursor: default; }
  button.primary { background: ${ACCENT}; border-color: ${ACCENT}; color: #fff; }
  button.primary:hover:not(.off) { background: #2563eb; }
`;

/**
 * A CSS selector for `el`: its id, if it's one that looks lasting and is
 * the page's only one; otherwise its kind and classes (those that don't
 * look made up afresh each time), under its parent's, and so on up until
 * it picks out `el` alone (or which of its kind it is, where it must).
 *
 * @param {Element} el
 * @returns {string}
 */
function selectorFor(el) {
  const doc = el.ownerDocument;
  const escape = doc.defaultView.CSS.escape;
  const count = (/** @type {string} */ selector) => {
    try {
      return doc.querySelectorAll(selector).length;
    } catch {
      return Infinity;
    }
  };
  const lasting = (/** @type {string} */ name) =>
    /^[A-Za-z_-][\w-]*$/.test(name) && name.length <= 40 && !/\d{4,}/.test(name);
  const parts = [];
  for (
    let node = el;
    node?.nodeType === 1 && node.localName !== "body" && node.localName !== "html";
    node = node.parentElement
  ) {
    if (node.id && lasting(node.id) && count(`#${escape(node.id)}`) === 1) {
      parts.unshift(`#${escape(node.id)}`);
      return parts.join(" > ");
    }
    const classes = [...node.classList].filter(lasting).slice(0, 3);
    const part = node.localName.replace(/[^\w-]/g, "") + classes.map((c) => `.${escape(c)}`).join("");
    parts.unshift(part);
    if (count(parts.join(" > ")) === 1) return parts.join(" > ");
    const kin = [...(node.parentElement?.children ?? [])].filter((c) => c.localName === node.localName);
    if (kin.length > 1) {
      parts[0] = `${part}:nth-of-type(${kin.indexOf(node) + 1})`;
      if (count(parts.join(" > ")) === 1) return parts.join(" > ");
    }
    if (parts.length >= 8) break;
  }
  return parts.join(" > ");
}

/**
 * A picker's button that can't be pressed now, or can: dimmed, and said so
 * (aria-disabled).
 *
 * @param {HTMLElement} button
 * @param {boolean} isOff
 */
function off(button, isOff) {
  button.classList.toggle("off", isOff);
  button.setAttribute("aria-disabled", String(isOff));
}

/**
 * The picker, over a page: what's under the pointer outlined, clicked to
 * choose it (and the elements like it the selector picks out, outlined
 * too), made broader (its parent) or narrower again, then blocked: hidden
 * on the site from now on, as a filter of the user's (Shields.sys.mjs:
 * blockElement). The page hears nothing of the pointer or the keys meanwhile
 * (Firefox's Screenshots keeps them from it the same way), and sees nothing
 * of it (drawn as anonymous content, which the page can't reach or style).
 * Esc stops it; Enter blocks; ↑ and ↓ are broader and narrower.
 */
class Picker {
  /**
   * The picker put over `actor`'s page: drawn, the pointer and the keys kept
   * from the page from now on, and `chosen` chosen to start with.
   *
   * @param {MosaicShieldsChild} actor the page's
   * @param {Element|null} [chosen=null] null: what's under the pointer is
   *   outlined, till one's clicked
   */
  constructor(actor, chosen = null) {
    this.actor = actor;
    this.win = actor.contentWindow;
    this.doc = actor.document;
    /** @type {Element[]} */
    this.chain = []; // the element clicked, then its parents
    this.at = 0; // which of them is chosen
    /** @type {Element|null} */
    this.hovered = null;
    this.frame = 0;
    this.content = this.doc.insertAnonymousContent();
    this.build();
    try {
      this.win.windowUtils.loadSheetUsingURIString(FRAMES_STYLE, this.win.windowUtils.AGENT_SHEET);
    } catch {}
    this.events = actor.docShell.chromeEventHandler;
    for (const type of PICKER_EVENTS) this.events.addEventListener(type, this, true);
    for (const type of ["scroll", "resize"]) this.win.addEventListener(type, this, true);
    this.win.addEventListener("pagehide", this, true);
    if (chosen) this.choose(chosen);
    else this.render();
  }

  /**
   * The picker's own content made: the outlines' place and its panel (the
   * selector, how many it picks out, a hint, its buttons), in the interface's
   * language and direction.
   */
  build() {
    /** @type {(tag: string, className?: string, text?: string) => HTMLElement} */
    const make = (tag, className, text) => {
      const node = this.doc.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const style = make("style");
    style.textContent = PICKER_STYLE;
    this.boxes = make("div");
    this.panel = make("div", "panel");
    // (In the interface's language and its direction; the selector, CSS, left to right.)
    this.panel.dir = Services.locale.isAppLocaleRTL ? "rtl" : "ltr";
    this.panel.lang = Services.locale.appLocaleAsBCP47;
    this.panel.setAttribute("role", "dialog");
    this.panel.setAttribute("aria-label", L10n.t("prompts-picker-title"));
    this.selectorText = make("div", "selector");
    this.countText = make("div", "count");
    const buttons = make("div", "buttons");
    const button = (/** @type {string} */ act, /** @type {string} */ label, className = "") => {
      const b = /** @type {HTMLButtonElement} */ (make("button", className, label));
      b.type = "button";
      b.dataset.act = act;
      return b;
    };
    this.broaderButton = button("broader", L10n.t("prompts-picker-broader"));
    this.narrowerButton = button("narrower", L10n.t("prompts-picker-narrower"));
    this.blockButton = button("block", L10n.t("prompts-picker-block"), "primary");
    buttons.append(
      this.broaderButton,
      this.narrowerButton,
      make("span", "gap"),
      button("cancel", L10n.t("prompts-button-cancel")),
      this.blockButton,
    );
    this.panel.append(
      make("div", "title", L10n.t("prompts-picker-title")),
      this.selectorText,
      this.countText,
      make("div", "hint", L10n.t("prompts-picker-hint")),
      buttons,
    );
    this.content.root.append(style, this.boxes, this.panel);
  }

  /**
   * The element chosen: the one clicked, or the parent of it the user's
   * broadened to. Null with none.
   *
   * @type {Element|null}
   */
  get chosen() {
    return this.chain[this.at] ?? null;
  }

  /**
   * The chosen element's CSS selector (selectorFor); "" with none chosen.
   *
   * @type {string}
   */
  get selector() {
    return this.chosen ? selectorFor(this.chosen) : "";
  }

  /**
   * The events kept from the page while the picker's over it. The pointer
   * moved: what's under it noted (and outlined, nothing chosen yet). A click on
   * the page: that element chosen. A click on one of the panel's buttons, or a
   * key: acted on (act, key). The wheel still scrolls the page. Scrolling or
   * resizing: the outlines placed again. The page going: the picker stopped.
   *
   * @param {KeyboardEvent & MouseEvent} event the pointer's or a key's; or the
   *   page's own (scroll, resize, pagehide)
   */
  handleEvent(event) {
    if (event.type === "pagehide") return this.stop();
    if (event.type === "scroll" || event.type === "resize") return this.placeSoon();
    if (!event.isTrusted) return undefined;
    event.stopImmediatePropagation();
    // (Preventing a pointerdown isn't allowed; the rest, the page's and ours alike.)
    const prevent = () => event.type !== "pointerdown" && event.preventDefault();
    if (event.type.startsWith("key")) {
      // (The browser's own shortcuts still work: only the page doesn't hear them.)
      if (!event.ctrlKey && !event.altKey && !event.metaKey) prevent();
      return event.type === "keydown" ? this.key(event.key) : undefined;
    }
    const own = /** @type {Element|null} */ (
      this.content.root.contains(/** @type {Node} */ (event.originalTarget)) ? event.originalTarget : null
    );
    if (own) {
      prevent();
      const act = /** @type {HTMLElement|null} */ (own.closest?.("[data-act]"));
      if (event.type === "click" && event.button === 0 && act && !act.classList.contains("off"))
        this.act(act.dataset.act);
      return undefined;
    }
    if (event.type === "wheel") return undefined; // (scrolling the page, still)
    prevent();
    if (event.type === "mousemove") {
      this.hovered = this.elementAt(event.clientX, event.clientY);
      if (!this.chosen) this.placeSoon();
    } else if (event.type === "click" && event.button === 0) {
      this.choose(this.elementAt(event.clientX, event.clientY));
    }
    return undefined;
  }

  /**
   * The page's element at a point (not the page itself): a frame there, in
   * what's there, if there is one (the last, the one drawn on top, mostly).
   *
   * @param {number} x px from the viewport's left
   * @param {number} y px from the viewport's top
   * @returns {Element|null}
   */
  elementAt(x, y) {
    let el = this.doc.elementFromPoint(x, y);
    const frame = [...(el ?? this.doc).querySelectorAll(FRAMES)].findLast((f) => {
      const r = f.getBoundingClientRect();
      return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
    });
    el = frame ?? el;
    return el && el !== this.doc.documentElement && el !== this.doc.body ? el : null;
  }

  /**
   * `el` chosen: outlined, with its parents (up to the page's body) to broaden
   * to. Nothing for none, or one gone from the page.
   *
   * @param {Element|null} el
   */
  choose(el) {
    if (!el?.isConnected) return;
    this.chain = [];
    for (let node = el; node && node !== this.doc.body && node !== this.doc.documentElement; node = node.parentElement)
      this.chain.push(node);
    this.at = 0;
    this.render();
  }

  /**
   * A key pressed: Esc stops the picker, Enter blocks, the up arrow is broader
   * and the down arrow narrower.
   *
   * @param {string} key a KeyboardEvent's key
   */
  key(key) {
    if (key === "Escape") this.stop();
    else if (key === "Enter") this.act("block");
    else if (key === "ArrowUp") this.act("broader");
    else if (key === "ArrowDown") this.act("narrower");
  }

  /**
   * One of the picker's actions: "cancel" (stopped), "block" (block), "broader"
   * (the chosen element's parent) or "narrower" (back down towards the one
   * clicked). The last two do nothing with none chosen.
   *
   * @param {string} what
   * @returns {Promise<void>|void} block's promise, for "block"
   */
  act(what) {
    if (what === "cancel") return this.stop();
    if (what === "block") return this.block();
    if (!this.chosen) return undefined;
    if (what === "broader") this.at = Math.min(this.at + 1, this.chain.length - 1);
    if (what === "narrower") this.at = Math.max(this.at - 1, 0);
    return this.render();
  }

  /**
   * The panel as things are now: the chosen element's selector and how many it
   * picks out (or, none chosen, to point at something), its buttons on or off;
   * and the outlines placed.
   */
  render() {
    const selector = this.selector;
    let count = 0;
    try {
      count = selector ? this.doc.querySelectorAll(selector).length : 0;
    } catch {}
    this.selectorText.textContent = selector || L10n.t("prompts-picker-nothing");
    this.countText.textContent = selector ? L10n.t("prompts-picker-count", { count }) : L10n.t("prompts-picker-point");
    off(this.broaderButton, !this.chosen || this.at >= this.chain.length - 1);
    off(this.narrowerButton, !this.chosen || this.at === 0);
    off(this.blockButton, !this.chosen);
    this.place();
  }

  /**
   * The outlines placed (place) at the page's next frame, once however often
   * it's asked before then.
   */
  placeSoon() {
    if (this.frame) return;
    this.frame = this.win.requestAnimationFrame(() => {
      this.frame = 0;
      this.place();
    });
  }

  /**
   * The outlines where the elements are now (the chosen one, then the others
   * its selector picks out; or what's under the pointer, nothing chosen), and
   * the panel out of their way.
   */
  place() {
    if (!this.content) return;
    /** @type {Element[]} */
    let shown = [];
    if (this.chosen) {
      try {
        shown = [
          this.chosen,
          ...[...this.doc.querySelectorAll(this.selector)].filter((el) => el !== this.chosen),
        ].slice(0, MOST_OUTLINED);
      } catch {
        shown = [this.chosen];
      }
    } else if (this.hovered?.isConnected) {
      shown = [this.hovered];
    }
    const boxes = shown
      .map((el) => el.getBoundingClientRect())
      .map((r, i) => {
        if (!r.width && !r.height) return null;
        const box = this.doc.createElement("div");
        box.className = i ? "box other" : "box";
        Object.assign(box.style, {
          left: `${r.left}px`,
          top: `${r.top}px`,
          width: `${r.width}px`,
          height: `${r.height}px`,
        });
        return box;
      })
      .filter(Boolean);
    this.boxes.replaceChildren(...boxes);
    // (Moved to the other side if it's over the chosen one: from its usual
    // corner, the bottom right, or bottom left right to left.)
    const first = shown[0]?.getBoundingClientRect();
    const bottom = this.win.innerHeight - 16 - this.panel.getBoundingClientRect().height;
    const over =
      first && (this.panel.dir === "rtl" ? first.left < 16 + 340 : first.right > this.win.innerWidth - 16 - 340);
    this.panel.classList.toggle("moved", Boolean(over && first.bottom > bottom));
  }

  /**
   * The chosen element blocked: its selector told to the browser (hidden on the
   * site from now on), hidden on this page at once, and the picker gone. If the
   * browser won't have it, the panel says so and the picker stays, to try
   * another. (One at a time: Enter pressed twice asks once. The page's
   * address as it is now, not as the picker started: a page that changes its
   * own, the browser would otherwise not take for this one.)
   */
  async block() {
    const selector = this.selector;
    if (!selector || this.blocking) return;
    this.blocking = true;
    off(this.blockButton, true);
    const filter = await this.actor
      .sendQuery("MosaicShields:Picked", { url: this.actor.url, selector })
      .catch(/** @returns {null} */ () => null)
      .finally(() => {
        this.blocking = false;
      });
    if (!filter) {
      this.countText.textContent = L10n.t("prompts-picker-failed");
      return;
    }
    this.actor.addStyles(`${selector} { display: none !important; }`);
    this.stop({ told: true });
  }

  /**
   * Gone from the page; the browser told it's over (`told`: it knows).
   *
   * @param {object} [options={}]
   * @param {boolean} [options.told=false]
   */
  stop({ told = false } = {}) {
    if (!this.content) return;
    for (const type of PICKER_EVENTS) this.events.removeEventListener(type, this, true);
    for (const type of ["scroll", "resize", "pagehide"]) this.win.removeEventListener(type, this, true);
    if (this.frame) this.win.cancelAnimationFrame(this.frame);
    try {
      this.win.windowUtils.removeSheetUsingURIString(FRAMES_STYLE, this.win.windowUtils.AGENT_SHEET);
    } catch {}
    try {
      this.doc.removeAnonymousContent(this.content);
    } catch {}
    this.content = null;
    if (this.actor.picker === this) this.actor.picker = null;
    if (!told) this.actor.sendQuery("MosaicShields:Picked", { url: this.actor.url }).catch(() => {});
  }
}

/**
 * One of the procedural filters' rules, as Ghostery's engine gives it: what
 * it picks out (`ast`, for Ghostery's matcher), and what's done with that:
 * removed or changed (`directive`), or given `attribute`, which the page's
 * styles hide.
 *
 * @typedef {{ ast: *, directive?: *, attribute?: string }} ProceduralRule
 */

/**
 * The shields' actor in each page and frame: puts in what the browser worked
 * out for it (styles, scriptlets, procedural filters) as it starts and as it
 * fills in, and runs the picker over it.
 */
export class MosaicShieldsChild extends JSWindowActorChild {
  /**
   * The frame's events. Its window made (DOMWindowCreated): shields started in
   * it (start). Its content loaded, with shields up: watched as it changes
   * (watchProcedural, watchDom). A right-click: what it was on remembered,
   * should its menu be to block it.
   *
   * @param {Event} event
   */
  handleEvent(event) {
    if (event.type === "DOMWindowCreated") return this.start();
    if (event.type === "DOMContentLoaded" && this.up) {
      this.watchProcedural();
      return this.watchDom();
    }
    // (What the page's right-click menu is for, should it be to block it.)
    if (event.type === "contextmenu")
      this.rightClicked =
        /** @type {Node|null} */ (event.target)?.nodeType === 1 ? Cu.getWeakReference(event.target) : null;
    return undefined;
  }

  /**
   * What the browser tells this page: "MosaicShields:Pick", the picker over it
   * (pick).
   *
   * @param {{ name: string, data: * }} message
   */
  receiveMessage(message) {
    if (message.name === "MosaicShields:Pick") return this.pick(message.data ?? {});
    return undefined;
  }

  /**
   * The picker over the page (Picker): with the frame in it whose browsing
   * context's `frameId` it is, or the element its right-click menu was for
   * (`fromMenu`), chosen to start with.
   *
   * @param {object} options
   * @param {number|null} [options.frameId=null]
   * @param {boolean} [options.fromMenu=false]
   */
  pick({ frameId = null, fromMenu = false }) {
    if (!this.document?.documentElement) return;
    this.picker?.stop();
    let chosen = null;
    if (frameId !== null)
      chosen =
        [...this.document.querySelectorAll("iframe, frame, embed, object")].find(
          (/** @type {HTMLIFrameElement} */ f) => f.browsingContext?.id === frameId,
        ) ?? null;
    else if (fromMenu) chosen = /** @type {Element|null} */ (this.rightClicked?.get() ?? null);
    if (chosen && (chosen.ownerDocument !== this.document || !chosen.isConnected)) chosen = null;
    try {
      this.picker = new Picker(this, chosen);
    } catch (error) {
      console.error("Mosaic Browser: blocking an element", error);
      this.sendQuery("MosaicShields:Picked", { url: this.url }).catch(() => {});
    }
  }

  /**
   * The actor gone with its page: its picker, if one's over it, taken away (the
   * browser isn't told).
   */
  didDestroy() {
    this.picker?.stop({ told: true });
  }

  /**
   * The page's address, as its document has it; "" with no document.
   *
   * @type {string}
   */
  get url() {
    return this.document?.documentURI ?? "";
  }

  /**
   * (A web page's, or a frame's with no address of its own, about:blank or
   * about:srcdoc, that's the page's that made it: by its principal.)
   */
  start() {
    const principal = this.document?.nodePrincipal;
    const uri = principal?.isContentPrincipal ? principal.URI : null;
    if (!uri?.schemeIs("http") && !uri?.schemeIs("https")) return;
    const hostname = uri.host;
    // (Not for a private window's page or a sandbox's: getting them at once
    // would show it the site was visited outside, this session. Nor for a
    // frame in a page whose site may have shields down: they're its page's.)
    const apart =
      this.browsingContext.usePrivateBrowsing || Boolean(this.browsingContext.originAttributes?.userContextId);
    const shared = apart || this.pageMayBeDown() ? null : Services.cpmm.sharedData.get(`${SHARED_KEY}:${hostname}`);
    const base = shared?.base ? Services.cpmm.sharedData.get(BASE_KEY) : "";
    let ran = null;
    if (shared) {
      this.up = true;
      ran = this.apply(shared);
      this.addStyles(base);
    }
    // (And the browser asked whether the lists' generic styles go in too:
    // not on every page of a site, $generichide on its searches, say. If
    // that's this page, what's kept isn't its own: taken out, and its own
    // asked for.)
    const ask = (/** @type {boolean} */ kept) => this.sendQuery("MosaicShields:Cosmetics", { url: this.url, kept });
    const answered = ask(Boolean(shared))
      .then((answer) => {
        if (shared && answer?.varies) {
          this.removeStyles(shared.styles);
          this.removeStyles(base);
          this.procedural = null;
          // (Its scriptlets ran already: the page's own others only.)
          return ask(false).then(
            (own) =>
              own && {
                ...own,
                scripts: own.scripts?.filter((/** @type {string} */ script) => !shared.scripts?.includes(script)),
              },
          );
        }
        if (shared && answer?.up && answer.base && !base) this.addStyles(Services.cpmm.sharedData.get(BASE_KEY));
        return shared ? null : answer;
      })
      .then((answer) => {
        if (!answer?.up) return undefined;
        if (answer.base) this.addStyles(Services.cpmm.sharedData.get(BASE_KEY));
        this.up = true;
        const running = this.apply(answer);
        if (this.document?.readyState !== "loading") {
          this.watchProcedural();
          this.watchDom();
        }
        return running;
      })
      .catch(() => {});
    // (With what's kept, the page waits only for its scriptlets to be
    // compiled, if they aren't yet; without, for the browser's answer too.)
    this.holdParser(shared ? ran : answered);
  }

  /**
   * The page's parser held until `promise` settles (HOLD_MOST at most), so its
   * scriptlets run before any of its own scripts, as Firefox holds it for an
   * extension's. Nothing for none, or a page already loaded.
   *
   * @param {Promise<*>|null|undefined} promise
   */
  holdParser(promise) {
    if (!promise) return;
    try {
      const doc = this.document;
      if (!doc || doc.readyState === "complete") return;
      /** @type {number|undefined} */
      let timer;
      const held = Promise.race([promise, new Promise((resolve) => (timer = setTimeout(resolve, HOLD_MOST)))]).finally(
        () => clearTimeout(timer),
      );
      doc.blockParsing(held, { blockScriptCreated: false });
    } catch {}
  }

  /**
   * Whether this frame's tab's page may be on a site with shields down (the
   * sites Shields.sys.mjs shares for farbling): the page's site known only
   * as its domain, for a page in another process.
   *
   * @returns {boolean}
   */
  pageMayBeDown() {
    const top = this.browsingContext.top;
    if (top === this.browsingContext) return false;
    const down = Services.cpmm.sharedData.get(FARBLING_KEY)?.down ?? [];
    if (!down.length) return false;
    const baseDomain = (/** @type {string} */ host) => {
      try {
        return Services.eTLD.getBaseDomainFromHost(host);
      } catch {
        return host;
      }
    };
    let site = "";
    try {
      site = top.window?.document?.nodePrincipal?.baseDomain ?? "";
    } catch {}
    if (!site) {
      try {
        site = /^\(https?,([^,)]+)/.exec(this.document.cookieJarSettings?.partitionKey ?? "")?.[1] ?? "";
      } catch {}
    }
    return !site || down.some((/** @type {string} */ s) => baseDomain(s) === site);
  }

  /**
   * What the browser worked out for the page put in: its `styles` added, its
   * `scripts` (scriptlets) run, and its `extended` (procedural filters' rules)
   * kept for watchProcedural.
   *
   * @param {object} cosmetics as Shields.sys.mjs's cosmetics gives it
   * @param {string} cosmetics.styles
   * @param {string[]} cosmetics.scripts
   * @param {ProceduralRule[]} cosmetics.extended
   * @returns {Promise<void>|undefined} runScripts', its scriptlets yet to be compiled
   */
  apply({ styles, scripts, extended }) {
    if (styles) this.addStyles(styles);
    if (extended?.length) this.procedural = extended;
    return scripts?.length ? this.runScripts(scripts) : undefined;
  }

  /**
   * The procedural filters' rules (shields/cosmetics.sys.mjs: cosmetics), kept to as
   * the page changes: what each picks out (Ghostery's matcher, for this
   * page's window) gets the rule's attribute, which the page's styles hide,
   * and loses it once it isn't picked out any more; or, as the rule says,
   * is removed, or has an attribute or a class taken off.
   */
  watchProcedural() {
    const rules = this.procedural;
    const win = this.contentWindow;
    if (!rules?.length || this.proceduralWatching || !win || !this.document?.documentElement) return;
    this.proceduralWatching = true;
    let selectors;
    try {
      selectors = ChromeUtils.importESModule(
        "resource://mosaic/modules/vendor/ghostery-selectors.sys.mjs",
      ).extendedSelectors(win);
    } catch (error) {
      console.error("Mosaic Browser: procedural filters", error);
      return;
    }
    let marked = new Map(); // element -> the attributes it was given
    let timer = null;
    let every = PROCEDURAL_EVERY;
    const run = () => {
      timer = null;
      const root = this.document?.documentElement;
      if (!root) return;
      const started = Date.now();
      const now = new Map();
      for (const rule of rules) {
        let found;
        try {
          found = selectors.querySelectorAll(root, rule.ast);
        } catch {
          continue;
        }
        for (const el of found) {
          if (rule.directive) {
            try {
              selectors.handlePseudoDirective(el, rule.directive);
            } catch {}
          } else if (rule.attribute) {
            if (!now.has(el)) now.set(el, new Set());
            now.get(el).add(rule.attribute);
            if (!el.hasAttribute(rule.attribute)) el.setAttribute(rule.attribute, "");
          }
        }
      }
      for (const [el, attributes] of marked)
        for (const attribute of attributes) if (!now.get(el)?.has(attribute)) el.removeAttribute(attribute);
      marked = now;
      every = Math.min(PROCEDURAL_MOST, Math.max(PROCEDURAL_EVERY, (Date.now() - started) * 10));
    };
    run();
    // (Not its attributes: the ones given here would set it off again. Its
    // text only if a rule reads it: a ticking clock's no reason otherwise.)
    const observer = new win.MutationObserver(() => {
      timer ??= win.setTimeout(run, every);
    });
    const text = rules.some((rule) => {
      try {
        return /"name":"(has-text|min-text-length|xpath)"/.test(JSON.stringify(rule.ast));
      } catch {
        return true;
      }
    });
    observer.observe(this.document.documentElement, { childList: true, subtree: true, characterData: text });
  }

  /**
   * `styles` put into the page, as a sheet of the user's (the page can't see or
   * change it), each selector a rule of its own (sheetFor). Nothing for none.
   *
   * @param {string} styles CSS
   */
  addStyles(styles) {
    if (!styles) return;
    try {
      const utils = this.contentWindow.windowUtils;
      utils.loadSheetUsingURIString(sheetFor(styles), utils.USER_SHEET);
    } catch {}
  }

  /**
   * `styles` taken out of the page again: the same text addStyles was given.
   *
   * @param {string} styles CSS
   */
  removeStyles(styles) {
    if (!styles) return;
    try {
      const utils = this.contentWindow.windowUtils;
      utils.removeSheetUsingURIString(sheetFor(styles), utils.USER_SHEET);
    } catch {}
  }

  /**
   * Each run in the page's own world and realm, where its scripts run: with
   * its Object and its JSON, not a sandbox's own, so that uBlock Origin's
   * scriptlets' checks pass and what they change is the page's. Whatever its
   * own rules say about scripts (its Content-Security-Policy is for the
   * page's, not ours): compiled (compiledScript), then run as Firefox runs an
   * extension's script there. At once, if all are compiled already.
   *
   * @param {string[]} scripts each scriptlet's code
   * @returns {Promise<void>|undefined} settling once they've run, if some
   *   weren't compiled yet
   */
  runScripts(scripts) {
    const compiled = scripts.map(compiledScript);
    const run = () => {
      let win;
      try {
        win = this.contentWindow;
      } catch {}
      if (!win) return;
      for (const { script } of compiled) {
        try {
          script?.executeInGlobal(win);
        } catch {}
      }
    };
    if (compiled.some(({ script }) => script === undefined))
      return Promise.all(compiled.map(({ ready }) => ready)).then(run);
    run();
    return undefined;
  }

  /**
   * The classes, ids and links in the page, as it fills in: styles for the
   * ads among them. (What's changed is looked at in batches, at most every
   * DOM_EVERY; and once the page has been changing for a while with nothing
   * new in it, only every DOM_SLOW: it's made of what's been seen, as uBlock
   * Origin reckons, till a view of a page made in place, say, brings more.)
   */
  watchDom() {
    if (this.watching || !this.document?.documentElement) return;
    this.watching = true;
    /** @type {Record<"classes"|"ids"|"hrefs", Set<string>>} */
    const seen = { classes: new Set(), ids: new Set(), hrefs: new Set() };
    /** @type {Record<"classes"|"ids"|"hrefs", string[]>} */
    let pending = { classes: [], ids: [], hrefs: [] };
    let count = 0;
    let idle = 0; // looks in a row that found nothing new
    let added = new Set();
    let changed = new Set();
    let timer = null;
    let observer = /** @type {MutationObserver|null} */ (null);
    const win = this.contentWindow;
    const add = (/** @type {"classes"|"ids"|"hrefs"} */ kind, /** @type {string|null} */ value) => {
      if (!value || seen[kind].has(value) || count >= MAX_TOKENS) return;
      seen[kind].add(value);
      count++;
      pending[kind].push(value);
    };
    const note = (/** @type {Element} */ el) => {
      if (el.nodeType !== 1) return;
      if (el.id) add("ids", el.id);
      for (const name of el.classList ?? []) add("classes", name);
      if (el.localName === "a") add("hrefs", el.getAttribute("href"));
    };
    const scan = (/** @type {Element} */ root) => {
      if (root.nodeType !== 1 || !root.isConnected) return;
      note(root);
      for (const el of root.querySelectorAll("[id], [class], a[href]")) note(el);
    };
    const flush = () => {
      timer = null;
      const [nodes, targets] = [added, changed];
      [added, changed] = [new Set(), new Set()];
      for (const node of nodes) scan(node);
      for (const el of targets) note(el);
      if (count >= MAX_TOKENS) observer?.disconnect();
      const dom = pending;
      if (!dom.classes.length && !dom.ids.length && !dom.hrefs.length) {
        idle++;
        return;
      }
      idle = 0;
      pending = { classes: [], ids: [], hrefs: [] };
      this.sendQuery("MosaicShields:Dom", { url: this.url, dom })
        .then((styles) => styles && this.addStyles(styles))
        .catch(() => {});
    };
    scan(this.document.documentElement);
    flush();
    observer = new win.MutationObserver((/** @type {MutationRecord[]} */ records) => {
      for (const record of records) {
        if (record.type === "attributes") changed.add(record.target);
        else for (const node of record.addedNodes) added.add(node);
      }
      timer ??= win.setTimeout(flush, idle >= DOM_IDLE ? DOM_SLOW : DOM_EVERY);
    });
    observer.observe(this.document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "id"],
    });
  }
}
