// @ts-check
/**
 * @file
 * What AI agents see of a page and do in it (modules/Agents.sys.mjs), in each
 * page and frame, in its own process. It's there only while the user has agents
 * on, and does nothing until the browser asks (agents/pages.sys.mjs, which
 * has looked at whether the agent may).
 *
 * Seeing: the page as an outline of what's in it (outline), each thing that
 * can be used with a number of its own (its ref), by which it's then used.
 * Numbers are never given twice in a tab, so one from a page that's gone
 * finds nothing, not another thing.
 *
 * Doing: with the mouse and keys as the page would have them from the
 * person's own (Firefox's own test tools make them: trusted, so buttons do
 * what they do), but only within the page: the real pointer stays where it is,
 * and no shortcut of the browser's is reached.
 *
 * What's typed in a password or card field isn't told, only that there's
 * something in it.
 */

/**
 * Loaded when first used. (Their types, for the checker; Firefox's own as
 * anything.)
 *
 * @type {{ setTimeout: typeof setTimeout, event: *, keyData: *, FilePickerHandler: *, addDebuggerToGlobal: *, debugger: * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  event: "chrome://remote/content/shared/webdriver/Event.sys.mjs",
  keyData: "chrome://remote/content/shared/webdriver/KeyData.sys.mjs",
  FilePickerHandler: "chrome://remote/content/shared/webdriver/FilePickerHandler.sys.mjs",
  addDebuggerToGlobal: "moz-src:///devtools/platform/jsdebugger.sys.mjs",
});
// (In a place of its own: Firefox puts it into whatever global it's given.)
ChromeUtils.defineLazyGetter(lazy, "debugger", () => {
  const place = /** @type {*} */ (
    Cu.Sandbox(Services.scriptSecurityManager.getSystemPrincipal(), { freshCompartment: true })
  );
  lazy.addDebuggerToGlobal(place);
  return new place.Debugger();
});

const SEEN_MAX = 30000; // elements looked at in a frame, before the outline's cut
const OUTLINE_MAX = 400000; // characters of it
const NAME_MAX = 200;
const TEXT_MAX = 500000; // characters of a page's text
const SCRIPT_MAX = 100000; // characters of what a script gives back
const STEADY_TRIES = 12; // times a moving thing's place is looked at again before it's used where it is
const STEADY_EVERY = 40; // ms
const KEY_EVERY = 12; // ms between keys typed one by one

// What can be used, by what it is to a screen reader (its role).
const USABLE = new Set([
  "link",
  "button",
  "textbox",
  "searchbox",
  "combobox",
  "listbox",
  "checkbox",
  "radio",
  "switch",
  "slider",
  "spinbutton",
  "tab",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "treeitem",
  "clickable",
  "file",
]);
// What else has a number: a part of the page to look at by itself.
const PARTS = new Set(["img", "iframe", "dialog", "alertdialog", "form", "main", "table", "grid", "video", "canvas"]);
// What's called by what's in it.
const NAMED_BY_CONTENT = new Set([
  "link",
  "button",
  "heading",
  "option",
  "tab",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "treeitem",
  "clickable",
  "checkbox",
  "radio",
  "switch",
]);
/** @type {Record<string, string>} */
const TAG_ROLES = {
  button: "button",
  summary: "button",
  textarea: "textbox",
  h1: "heading",
  h2: "heading",
  h3: "heading",
  h4: "heading",
  h5: "heading",
  h6: "heading",
  img: "img",
  nav: "navigation",
  main: "main",
  aside: "complementary",
  form: "form",
  table: "table",
  tr: "row",
  th: "columnheader",
  td: "cell",
  li: "listitem",
  dialog: "dialog",
  option: "option",
  progress: "progressbar",
  meter: "meter",
  article: "article",
  iframe: "iframe",
  frame: "iframe",
  video: "video",
  audio: "audio",
  canvas: "canvas",
  fieldset: "group",
};
/** @type {Record<string, string>} */
const INPUT_ROLES = {
  button: "button",
  submit: "button",
  reset: "button",
  image: "button",
  checkbox: "checkbox",
  radio: "radio",
  range: "slider",
  number: "spinbutton",
  search: "searchbox",
  file: "file",
};
const SKIPPED = new Set(["script", "style", "noscript", "template", "head", "link", "meta", "title", "datalist"]);
// Keys by their names (KeyboardEvent.key), as Firefox's test tools have them.
/** @type {Record<string, string>} */
const KEYS = {
  enter: "\uE006",
  return: "\uE006",
  tab: "\uE004",
  escape: "\uE00C",
  esc: "\uE00C",
  backspace: "\uE003",
  delete: "\uE017",
  del: "\uE017",
  insert: "\uE016",
  space: " ",
  arrowleft: "\uE012",
  left: "\uE012",
  arrowup: "\uE013",
  up: "\uE013",
  arrowright: "\uE014",
  right: "\uE014",
  arrowdown: "\uE015",
  down: "\uE015",
  home: "\uE011",
  end: "\uE010",
  pageup: "\uE00E",
  pagedown: "\uE00F",
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`f${i + 1}`, String.fromCharCode(0xe031 + i)])),
};
/** @type {Record<string, string>} */
const MODIFIERS = {
  control: "ctrlKey",
  ctrl: "ctrlKey",
  shift: "shiftKey",
  alt: "altKey",
  option: "altKey",
  meta: "metaKey",
  cmd: "metaKey",
  win: "metaKey",
};

// Something dragged as pages have it (HTML's drag and drop), made and sent in
// the page's own world: Firefox's own drag would be Windows', on the screen.
const DRAG = `((from, to, start, end) => {
  const data = new DataTransfer();
  const send = (type, el, at) =>
    el.dispatchEvent(
      new DragEvent(type, {
        bubbles: true, cancelable: type !== "dragleave" && type !== "dragend", composed: true, view: window,
        clientX: at.x, clientY: at.y, dataTransfer: data,
      }),
    );
  if (!send("dragstart", from, start)) return false;
  send("drag", from, start);
  send("dragenter", to, end);
  const taken = !send("dragover", to, end);
  if (taken) send("drop", to, end);
  else send("dragleave", to, end);
  send("dragend", from, end);
  return taken;
})`;

// A right click's menu asked of the page, in its own world: a page that has a
// menu of its own shows it; Firefox's isn't opened over the person's work.
const MENU = `((el, at) =>
  !el.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true, cancelable: true, composed: true, view: window, button: 2, clientX: at.x, clientY: at.y,
    }),
  ))`;

// A PDF's text, asked of the viewer it's shown in: every page's, though only
// those near where it's scrolled to are drawn.
const PDF_TEXT = `
  const pdf = window.PDFViewerApplication?.pdfDocument;
  let text = "";
  for (let n = 1; pdf && n <= pdf.numPages && text.length < ${TEXT_MAX}; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    const words = items.map((item) => (item.str ?? "") + (item.hasEOL ? "\\n" : "")).join("");
    text += (n > 1 ? "\\n\\n" : "") + "[Page " + n + " of " + pdf.numPages + "]\\n" + words;
  }
  return text;`;

// What a script gave back, or the page said in its console, as text: said by
// the page's own world, so nothing of the browser's touches what it made.
const DESCRIBE = `((value, max) => {
  const seen = new WeakSet();
  const plain = (key, each) => {
    if (typeof each === "bigint") return each + "n";
    if (typeof each === "function") return "[function " + (each.name || "") + "]";
    if (typeof each === "symbol") return String(each);
    if (each instanceof window.Error || each instanceof Error) return String(each.stack ? each + "\\n" + each.stack : each);
    if (each instanceof Element) return "<" + each.localName + (each.id ? "#" + each.id : "") + ">";
    if (each instanceof Node) return "[" + each.nodeName + "]";
    if (each instanceof window.Map) return Object.fromEntries(each);
    if (each instanceof window.Set) return [...each];
    if (each && typeof each === "object") {
      if (seen.has(each)) return "[seen above]";
      seen.add(each);
      if (typeof each.length === "number" && typeof each.item === "function") return Array.from(each);
    }
    return each;
  };
  let text;
  try {
    text = typeof value === "string" ? value : JSON.stringify(value, plain, 1);
  } catch {}
  text ??= String(value);
  return text.length > max ? text.slice(0, max) + "… (cut)" : text;
})`;

/** Why something couldn't be done, for the agent to read. */
class Problem extends Error {}

/**
 * How something in the page is found: by its number, by a CSS selector, or by
 * where it is in the page as it's shown.
 *
 * @typedef {{ ref?: number, selector?: string, x?: number, y?: number }} Target
 */

/**
 * A part of the outline: something in the page, text, or a break between two
 * texts.
 *
 * @typedef {{ role: string, name: string, marks: string[], says: string, ref: string|null, frame: number|null, within: Piece[] }} Thing
 * @typedef {Thing|string|null} Piece
 */

/**
 * Waits `ms`; or throws, if what's being done is to stop.
 *
 * @typedef {(ms: number) => Promise<void>} Pause
 */

/**
 * A line of the outline: how far in it is, its text, and the frame whose own
 * outline goes under it.
 *
 * @typedef {{ in: number, text: string, frame?: number, usable?: boolean }} OutlineLine
 */

const after = (/** @type {number} */ ms) => new Promise((resolve) => lazy.setTimeout(resolve, ms));
const tidy = (/** @type {*} */ text) =>
  String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
const short = (/** @type {*} */ text, max = NAME_MAX) => {
  const said = tidy(text);
  return said.length > max ? `${said.slice(0, max - 1)}…` : said;
};
const quoted = (/** @type {string} */ text) => `"${text.replace(/"/g, "'")}"`;

/** A frame's end: what's in it told, and things done in it. */
export class MosaicAgentChild extends JSWindowActorChild {
  /** The numbered things, by number. @type {Map<number, WeakRef<Element>>} */
  #things = new Map();
  /** Their numbers. @type {WeakMap<Element, number>} */
  #numbers = new WeakMap();
  /** The next number (the browser says from where: it's the tab's), and what goes before it, which says whose frame it's in. */
  #next = 1;
  #prefix = "e";
  /** What was last told it has the keyboard (tellFocus). @type {WeakRef<Element>|null} */
  #focused = null;
  /** The page's own world, for DRAG and the like. @type {*} */
  #world = null;
  /** What's being done, by the browser's number for it, and whether it's to go on. @type {Map<number, { stopped: boolean }>} */
  #doing = new Map();

  /**
   * What the browser asks, done: `data.what` is one of the methods in DOES.
   * What can't be done answers { problem }, in words for the agent. Or, by
   * MosaicAgent:Stop, what's being done stopped before its next step (each
   * waits between them by the `pause` it's given).
   *
   * @param {{ name: string, data: { what: string, id: number, next?: number, prefix?: string, [name: string]: * } }} message
   * @returns {Promise<object|null>} with `next`, the next number that's free
   */
  async receiveMessage({ name, data }) {
    if (name === "MosaicAgent:Stop") {
      const doing = this.#doing.get(data.id);
      if (doing) doing.stopped = true;
      return null;
    }
    const does = DOES[data.what];
    if (!does || !this.contentWindow || !this.document) return { problem: "The page has gone." };
    this.#next = Math.max(this.#next, data.next ?? 1);
    this.#prefix = data.prefix ?? this.#prefix;
    const doing = { stopped: false };
    this.#doing.set(data.id, doing);
    const pause = async (/** @type {number} */ ms) => {
      await after(ms);
      if (doing.stopped) throw new Problem("Stopped.");
    };
    try {
      return { ...(await does.call(this, { ...data, pause })), next: this.#next };
    } catch (error) {
      if (error instanceof Problem) return { problem: error.message, next: this.#next };
      if (!this.contentWindow || Cu.isDeadWrapper(this.document)) return { problem: "The page has gone." };
      throw error;
    } finally {
      this.#doing.delete(data.id);
    }
  }

  /**
   * A thing's ref: its number, given now if it has none, and its frame's.
   *
   * @param {Element} el
   * @returns {string}
   */
  refOf(el) {
    let number = this.#numbers.get(el);
    if (!number) {
      number = this.#next++;
      this.#numbers.set(el, number);
      this.#things.set(number, new WeakRef(el));
    }
    return `${this.#prefix}${number}`;
  }

  /**
   * The page's own world: a script put in it runs as the page's do.
   *
   * @returns {*}
   */
  world() {
    this.#world ??= Cu.Sandbox(/** @type {*} */ (this.contentWindow), {
      sandboxPrototype: this.contentWindow,
      wantXrays: false,
      sameZoneAs: this.contentWindow,
      sandboxName: "Mosaic Browser agents",
    });
    return this.#world;
  }

  /**
   * The thing an agent means.
   *
   * @param {Target} target
   * @returns {Element}
   */
  find({ ref, selector }) {
    if (ref !== undefined) {
      const el = this.#things.get(ref)?.deref();
      if (!el?.isConnected) throw new Problem("That's not on the page any more: take a new snapshot for what is.");
      return el;
    }
    let all;
    try {
      all = [...this.document.querySelectorAll(selector ?? "")];
    } catch {
      throw new Problem(`Not a CSS selector: ${short(selector)}`);
    }
    if (!all.length) throw new Problem(`Nothing on the page matches ${short(selector)}`);
    return all.find(isSeen) ?? all[0];
  }

  /**
   * What's at a point of the page as it's shown, however deep in shadow roots.
   *
   * @param {number} x
   * @param {number} y
   * @returns {Element|null}
   */
  at(x, y) {
    let el = this.document.elementFromPoint(x, y);
    for (;;) {
      const inner = shadowOf(el)?.elementFromPoint(x, y);
      if (!inner || inner === el) return el;
      el = inner;
    }
  }

  /**
   * Where to use a thing: a point of it that's in view (it's scrolled to),
   * once it's stopped moving, with nothing over it.
   *
   * @param {Element} el
   * @param {boolean} [covered=false] though something's over it
   * @returns {Promise<{ x: number, y: number }>}
   */
  async pointOf(el, covered = false) {
    const win = this.contentWindow;
    if (!el.isConnected) throw new Problem("That's not on the page any more.");
    // (A box or a round button drawn by its label, itself hidden: the label's.)
    const labels = /** @type {*} */ (el).labels;
    if (!isSeen(el) && labels?.length) el = [...labels].find(isSeen) ?? el;
    if (!isSeen(el)) throw new Problem(`${this.describe(el)} isn't shown on the page.`);
    const place = () => {
      const rect = [...el.getClientRects()].find((r) => r.width > 0 && r.height > 0) ?? el.getBoundingClientRect();
      return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    };
    const inView = (/** @type {{ left: number, top: number, right: number, bottom: number }} */ r) =>
      r.top >= 0 && r.left >= 0 && r.bottom <= win.innerHeight && r.right <= win.innerWidth;
    if (!inView(place())) el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    let rect = place();
    for (let i = 0; i < STEADY_TRIES; i++) {
      await after(STEADY_EVERY);
      if (!this.contentWindow || !el.isConnected) throw new Problem("That went from the page as it was gone to.");
      const now = place();
      const steady = Math.abs(now.left - rect.left) < 1 && Math.abs(now.top - rect.top) < 1;
      rect = now;
      if (steady) break;
    }
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const width = Math.min(win.innerWidth, rect.right) - left;
    const height = Math.min(win.innerHeight, rect.bottom) - top;
    if (width <= 0 || height <= 0) throw new Problem(`${this.describe(el)} can't be scrolled into view.`);
    let over = null;
    for (const [across, down] of [
      [0.5, 0.5],
      [0.25, 0.5],
      [0.75, 0.5],
      [0.5, 0.25],
      [0.5, 0.75],
    ]) {
      const point = { x: left + width * across, y: top + height * down };
      const hit = this.at(point.x, point.y);
      if (covered || !hit || related(hit, el)) return point;
      over ??= hit;
    }
    throw new Problem(
      `${this.describe(el)} is covered by ${this.describe(over)}, which would be clicked in its place: close or move that first.`,
    );
  }

  /**
   * A thing in a few words, with its number.
   *
   * @param {Element} el
   * @returns {string}
   */
  describe(el) {
    const role = roleOf(el) ?? `<${el.localName}>`;
    const name = short(nameOf(el, role) || el.textContent, 80);
    return `${role}${name ? ` ${quoted(name)}` : ""} [ref=${this.refOf(el)}]`;
  }

  /**
   * The mouse, at a point.
   *
   * @param {string} type "mousemove", "mousedown" or "mouseup"
   * @param {{ x: number, y: number }} point
   * @param {{ button?: number, clickCount?: number, buttons?: number, modifiers?: number }} [how]
   */
  mouse(type, point, how = {}) {
    const win = /** @type {*} */ (this.contentWindow);
    if (!win) return;
    natively(win, () => win.synthesizeMouseEvent(type, point.x, point.y, how, { isDOMEventSynthesized: true }));
    if (type === "mousedown") this.tellFocus();
  }

  /**
   * A key pressed and let go, with those held.
   *
   * @param {string} key a character, or one of KEYS'
   * @param {Record<string, boolean>} [held] "ctrlKey" and the like
   */
  key(key, held = {}) {
    const win = this.contentWindow;
    if (!win) return;
    const typed = held.shiftKey ? lazy.keyData.getShiftedKey(key) : key;
    natively(win, () => lazy.event.sendSingleKey({ ...lazy.keyData.getData(typed), ...held }, win));
    this.tellFocus();
  }

  /**
   * What has the keyboard told so, and what had it that it doesn't any more,
   * as Firefox does by itself in the tab in front, and only there: a field
   * that isn't told takes no keys (its editor's not ready for any), and a
   * page that opens a list as its field's gone to never would.
   */
  tellFocus() {
    const win = /** @type {*} */ (this.contentWindow);
    if (!win || !this.document) return;
    const was = this.#focused?.deref() ?? null;
    if (this.document.hasFocus()) {
      this.#focused = null;
      return;
    }
    const now = focusedIn(this.document);
    const el = now === this.document.body || now === this.document.documentElement ? null : now;
    if (was === el) return;
    this.#focused = el && new WeakRef(el);
    const tell = (/** @type {Element} */ to, /** @type {string} */ type, /** @type {Element|null} */ relatedTarget) =>
      to.dispatchEvent(
        new win.FocusEvent(type, { bubbles: type.length > 5, composed: true, relatedTarget, view: win }), // (focusin and focusout bubble; focus and blur don't)
      );
    natively(win, () => {
      if (was?.isConnected) for (const type of ["blur", "focusout"]) tell(was, type, el);
      if (el?.isConnected) for (const type of ["focus", "focusin"]) tell(el, type, was);
    });
  }

  /**
   * Something done that may have the page ask for a file: Windows' own window
   * for it isn't opened, and what asked is found.
   *
   * @param {() => Promise<void>} act
   * @returns {Promise<string>} what asked for one, in words; "": nothing did
   */
  async withoutFilePicker(act) {
    let asked = "";
    const watch = (/** @type {*} */ input) => {
      if (input?.ownerDocument === this.document) asked = this.describe(input);
    };
    Services.obs.addObserver(watch, "file-input-picker-opening");
    lazy.FilePickerHandler.dismissFilePickers(this);
    try {
      await act();
      await after(150);
    } finally {
      Services.obs.removeObserver(watch, "file-input-picker-opening");
      lazy.FilePickerHandler.allowFilePickers(this);
    }
    return asked;
  }

  /**
   * The frame a point or a thing is really in, if it's another's: where the
   * browser asks instead.
   *
   * @param {Element|null} el
   * @param {{ x: number, y: number }} [point]
   * @returns {{ frame: number, x?: number, y?: number }|null}
   */
  frameAt(el, point) {
    const context = /** @type {*} */ (el)?.browsingContext;
    if (!context || (el?.localName !== "iframe" && el?.localName !== "frame")) return null;
    if (!point) return { frame: context.id };
    const rect = el.getBoundingClientRect();
    return { frame: context.id, x: point.x - rect.left - el.clientLeft, y: point.y - rect.top - el.clientTop };
  }

  /**
   * A field ready to be typed in: in view, and with the keyboard.
   *
   * @param {Element} el
   */
  focus(el) {
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    /** @type {HTMLElement} */ (el).focus({ preventScroll: true });
    this.tellFocus();
  }

  // ---- The outline ----

  /**
   * What's in `node`, as the outline has it.
   *
   * @param {Node} node
   * @param {{ seen: number, cut: boolean, pointer: boolean }} walk `pointer`: it's
   *   within something that shows the pointing hand
   * @returns {Piece[]}
   */
  pieces(node, walk) {
    if (node.nodeType === 3) return [node.nodeValue ?? ""];
    if (node.nodeType !== 1) return [];
    const el = /** @type {HTMLElement} */ (node);
    if (SKIPPED.has(el.localName)) return [];
    if (++walk.seen > SEEN_MAX) {
      walk.cut = true;
      return [];
    }
    if (el.getAttribute("aria-hidden") === "true" || !el.checkVisibility()) return [];
    const style = this.contentWindow.getComputedStyle(el);
    const hidden = style.visibility !== "visible";
    let role = hidden ? null : roleOf(el);
    const pointer = style.cursor === "pointer";
    if (
      !hidden &&
      !role &&
      ((pointer && !walk.pointer) || el.hasAttribute("onclick") || (el.hasAttribute("tabindex") && el.tabIndex >= 0))
    )
      role = "clickable";
    if (!hidden && el.isContentEditable && !(/** @type {HTMLElement} */ (el.parentElement)?.isContentEditable))
      role = "textbox";
    // A field's label: the field says it. And if the field itself is hidden,
    // its label drawn in its place (a box to tick, often), the label's the field.
    const field = el.localName === "label" && !hidden ? /** @type {*} */ (el).control : null;
    const labels = field && nameOf(field, roleOf(field) ?? "") === tidy(el.innerText);
    if (field && !field.checkVisibility({ visibilityProperty: true })) {
      const its = field.type === "hidden" ? null : roleOf(field);
      if (its) return [this.thing(field, its, [])];
    }
    const inner = [];
    if (role !== "iframe" && role !== "video" && role !== "audio" && el.localName !== "textarea") {
      const was = walk.pointer;
      walk.pointer ||= pointer || USABLE.has(role ?? "");
      for (const child of childrenOf(el)) {
        const some = this.pieces(child, walk);
        // (The text of something hidden, though what's in it may show.)
        inner.push(...(hidden || labels ? some.filter((piece) => typeof piece !== "string") : some));
      }
      walk.pointer = was;
    }
    const block = !/^(inline|contents|ruby)/.test(style.display);
    if (!role) return block ? [null, ...inner, null] : inner;
    if (role === "clickable" && !tidy(el.innerText) && !nameOf(el, role)) return [null, ...inner, null];
    return [this.thing(el, role, inner)];
  }

  /**
   * A thing of the outline.
   *
   * @param {HTMLElement} el
   * @param {string} role
   * @param {Piece[]} within
   * @returns {Thing}
   */
  thing(el, role, within) {
    const name = short(nameOf(el, role));
    const marks = marksOf(el, role);
    if (el === this.document.activeElement) marks.push("focused");
    // (What's named by what's in it says it once: only the things in it stay.)
    if (NAMED_BY_CONTENT.has(role))
      within = within.filter((piece) => piece && typeof piece === "object" && (piece.ref || piece.name !== name));
    if (role === "img" || role === "canvas") within = within.filter((piece) => piece && typeof piece === "object");
    const usable = USABLE.has(role);
    return {
      role,
      name,
      marks,
      says: saysOf(el, role),
      ref: usable || PARTS.has(role) ? this.refOf(el) : null,
      frame: role === "iframe" ? (/** @type {*} */ (el).browsingContext?.id ?? null) : null,
      within,
    };
  }
}

// ---- What's asked of a page: each by its name (`what`) ----

/** @type {Record<string, (this: MosaicAgentChild, data: *) => object|Promise<object>>} */
const DOES = {
  /**
   * The frame as an outline: a line for each thing and each text in it.
   *
   * @param {{ target?: Target, usable?: boolean }} data `target`: only what's in
   *   that; `usable`: only what can be used
   * @returns {{ lines: OutlineLine[], cut: boolean }}
   */
  outline({ target, usable = false }) {
    const root = target ? this.find(target) : (this.document.body ?? this.document.documentElement);
    const walk = { seen: 0, cut: false, pointer: false };
    const pieces = root ? this.pieces(root, walk) : [];
    const lines = linesOf(pieces, usable);
    let size = 0;
    const end = lines.findIndex((line) => (size += line.text.length + line.in * 2) > OUTLINE_MAX);
    return { lines: end === -1 ? lines : lines.slice(0, end), cut: walk.cut || end !== -1 };
  },

  /**
   * The frame's text, as it's shown (a PDF's: all its pages', without the
   * viewer's own buttons).
   *
   * @param {{ target?: Target, part?: string }} data `part`: "selection", or
   *   "main" (its main part, if it says which that is)
   * @returns {Promise<{ text: string }>}
   */
  async read({ target, part }) {
    const doc = this.document;
    if (part === "selection") return { text: String(this.contentWindow.getSelection() ?? "").slice(0, TEXT_MAX) };
    if (!target && doc.nodePrincipal.originNoSuffix === "resource://pdf.js")
      return DOES.script.call(this, { script: PDF_TEXT, most: TEXT_MAX });
    const root = /** @type {HTMLElement|null} */ (
      target
        ? this.find(target)
        : (part === "main" &&
            [...doc.querySelectorAll("main, [role=main], article")]
              .filter(isSeen)
              .sort((a, b) => (b.textContent?.length ?? 0) - (a.textContent?.length ?? 0))[0]) ||
          doc.body
    );
    return { text: (root?.innerText ?? root?.textContent ?? "").slice(0, TEXT_MAX) };
  },

  /**
   * How the frame stands: for waiting on, and for saying where a page is.
   *
   * @param {{ text?: string, selector?: string }} data looked for in it
   * @returns {object}
   */
  state({ text, selector }) {
    const win = this.contentWindow;
    const doc = this.document;
    /** @type {{ found?: boolean, [name: string]: * }} */
    const now = {
      ready: doc.readyState,
      width: win.innerWidth,
      height: win.innerHeight,
      x: Math.round(win.scrollX),
      y: Math.round(win.scrollY),
      pageWidth: doc.documentElement?.scrollWidth ?? 0,
      pageHeight: doc.documentElement?.scrollHeight ?? 0,
    };
    if (text !== undefined) now.found = tidy(doc.body?.innerText).toLowerCase().includes(tidy(text).toLowerCase());
    if (selector !== undefined) {
      try {
        now.found = [...doc.querySelectorAll(selector)].some(isSeen);
      } catch {
        throw new Problem(`Not a CSS selector: ${short(selector)}`);
      }
    }
    return now;
  },

  /**
   * Where a thing is, scrolled into view: for a picture of it.
   *
   * @param {{ target: Target }} data
   * @returns {Promise<object>} its rectangle in the page (not as it's scrolled)
   */
  async place({ target }) {
    const el = this.find(target);
    const frame = this.frameAt(el);
    const win = this.contentWindow;
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    await after(STEADY_EVERY);
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) throw new Problem(`${this.describe(el)} isn't shown on the page.`);
    return {
      x: rect.left + win.scrollX,
      y: rect.top + win.scrollY,
      width: rect.width,
      height: rect.height,
      isFrame: Boolean(frame),
    };
  },

  /**
   * A click.
   *
   * @param {{ target: Target, button?: string, double?: boolean, modifiers?: string[] }} data
   * @returns {Promise<object>} `did`: what was clicked, in words; or `frame`:
   *   it's in that one, to be asked there; `file`: what then asked for a file
   */
  async click({ target, button = "left", double = false, modifiers = [] }) {
    /** @type {Element|null} */
    let el;
    /** @type {{ x: number, y: number }} */
    let point;
    if (target.x !== undefined && target.y !== undefined) {
      point = { x: target.x, y: target.y };
      el = this.at(point.x, point.y);
      if (!el) throw new Problem("That's outside the page as it's shown.");
    } else {
      el = this.find(target);
      point = await this.pointOf(el);
    }
    const frame = this.frameAt(el, point);
    if (frame) return frame;
    const did = this.describe(el);
    if (el.localName === "option" || (el.localName === "select" && button === "left"))
      throw new Problem(`${did} is a list to choose from: use select_option.`);
    const file = /** @type {*} */ (el.localName === "label" ? /** @type {HTMLLabelElement} */ (el).control : el);
    if (file?.localName === "input" && file.type === "file") return { did, file: this.describe(file) };
    const number = button === "right" ? 2 : button === "middle" ? 1 : 0;
    const held = modifierBits(this.contentWindow, modifiers);
    const asked = await this.withoutFilePicker(async () => {
      this.mouse("mousemove", point, { modifiers: held });
      for (let clickCount = 1; clickCount <= (double ? 2 : 1); clickCount++) {
        this.mouse("mousedown", point, { button: number, clickCount, modifiers: held });
        this.mouse("mouseup", point, { button: number, clickCount, modifiers: held });
      }
      if (number === 2 && this.contentWindow) {
        Cu.evalInSandbox(MENU, this.world())(this.at(point.x, point.y) ?? el, Cu.cloneInto(point, this.world()));
      }
    });
    return { did, ...(asked ? { file: asked } : {}) };
  },

  /**
   * The mouse over something.
   *
   * @param {{ target: Target }} data
   * @returns {Promise<object>}
   */
  async hover({ target }) {
    const el = target.x !== undefined ? this.at(target.x, target.y ?? 0) : this.find(target);
    if (!el) throw new Problem("That's outside the page as it's shown.");
    const point = target.x !== undefined ? { x: target.x, y: target.y ?? 0 } : await this.pointOf(el);
    const frame = this.frameAt(el, point);
    if (frame) return frame;
    this.mouse("mousemove", { x: point.x - 1, y: point.y });
    this.mouse("mousemove", point);
    return { did: this.describe(el) };
  },

  /**
   * One thing dragged onto another (both in this frame).
   *
   * @param {{ target: Target, to: Target }} data
   * @returns {Promise<object>}
   */
  async drag({ target, to }) {
    const from = target.x !== undefined ? this.at(target.x, target.y ?? 0) : this.find(target);
    const onto = to.x !== undefined ? this.at(to.x, to.y ?? 0) : this.find(to);
    if (!from || !onto) throw new Problem("That's outside the page as it's shown.");
    // (The second in view first, then the first: where both are seen, if they can be.)
    if (to.x === undefined) await this.pointOf(onto, true);
    const start = target.x !== undefined ? { x: target.x, y: target.y ?? 0 } : await this.pointOf(from);
    let end = { x: to.x ?? 0, y: to.y ?? 0 };
    if (to.x === undefined) {
      const rect = onto.getBoundingClientRect();
      end = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    const did = `${this.describe(from)} onto ${this.describe(onto)}`;
    const dragged = from.closest("[draggable=true], a[href], img");
    if (dragged && dragged.getAttribute("draggable") !== "false") {
      const world = this.world();
      const taken = Cu.evalInSandbox(DRAG, world)(dragged, onto, Cu.cloneInto(start, world), Cu.cloneInto(end, world));
      if (!taken) throw new Problem(`The page didn't take ${did}.`);
      return { did };
    }
    this.contentWindow.getSelection()?.removeAllRanges();
    this.mouse("mousemove", start);
    this.mouse("mousedown", start, { button: 0, clickCount: 1 });
    for (let step = 1; step <= 10; step++) {
      await after(16);
      this.mouse(
        "mousemove",
        { x: start.x + ((end.x - start.x) * step) / 10, y: start.y + ((end.y - start.y) * step) / 10 },
        { buttons: 1 },
      );
    }
    this.mouse("mouseup", end, { button: 0, clickCount: 1 });
    return { did };
  },

  /**
   * Text put in a field: all at once, as a password manager does, or a key
   * at a time (`slowly`), for a page that follows them.
   *
   * @param {{ target?: Target, text: string, add?: boolean, slowly?: boolean, submit?: boolean, pause: Pause }} data
   *   `target`: none, the field with the keyboard; `add`: after what's in it, not
   *   in its place; `submit`: Enter after
   * @returns {Promise<object>}
   */
  async type({ target, text, add = false, slowly = false, submit = false, pause }) {
    let el = /** @type {*} */ (target ? this.find(target) : focusedIn(this.document));
    const frame = this.frameAt(el);
    if (frame) return frame;
    // (A label, or something round the field: the field.)
    if (el?.localName === "label") el = el.control ?? el;
    if (el && !canType(el)) {
      const inside = [...el.querySelectorAll("input, textarea, [contenteditable]")].filter(
        (each) => canType(each) && isSeen(each),
      );
      if (inside.length === 1) el = inside[0];
    }
    if (!el || !canType(el)) {
      if (el?.localName === "select") throw new Problem(`${this.describe(el)} is a list: use select_option.`);
      if (el?.type === "file") throw new Problem(`${this.describe(el)} takes a file: use upload_file.`);
      throw new Problem(
        target ? `${this.describe(el)} can't be typed in.` : "No field has the keyboard: say which with ref.",
      );
    }
    if (el.disabled || el.readOnly)
      throw new Problem(`${this.describe(el)} is ${el.disabled ? "disabled" : "read-only"}.`);
    const did = this.describe(el);
    this.focus(el);
    const field = el.localName === "input" || el.localName === "textarea";
    if (slowly) {
      if (!add) {
        if (field) el.select();
        else this.contentWindow.getSelection()?.selectAllChildren(el);
        this.key(KEYS.backspace);
      } else if (field) {
        try {
          el.setSelectionRange(el.value.length, el.value.length);
        } catch {} // (a number field, say, has none)
      } else this.contentWindow.getSelection()?.collapse(el, el.childNodes.length);
      // (Without those that stand for keys to what presses them: KEYS.)
      for (const letter of text.replace(/\r\n?/g, "\n").replace(/\p{Co}/gu, "")) {
        if (!this.contentWindow) throw new Problem("The page went as it was typed in.");
        this.key(letter === "\n" ? KEYS.enter : letter);
        await pause(KEY_EVERY);
      }
    } else if (field) {
      natively(this.contentWindow, () => el.setUserInput(add ? el.value + text : text));
      if (!add && text && !el.value)
        throw new Problem(
          `${did} didn't take that${el.type === "date" ? ": a date is given as 2026-01-31" : ""} (it's a ${el.type} field).`,
        );
    } else {
      const selection = this.contentWindow.getSelection();
      if (add) selection?.collapse(el, el.childNodes.length);
      else selection?.selectAllChildren(el);
      const done = natively(this.contentWindow, () =>
        text ? this.document.execCommand("insertText", false, text) : this.document.execCommand("delete"),
      );
      if (!done) throw new Problem(`${did} didn't take that: try again with slowly.`);
    }
    if (submit) {
      await pause(KEY_EVERY);
      this.key(KEYS.enter);
    }
    return { did };
  },

  /**
   * Keys pressed, one after another ("Enter", "Control+A", "x"), where the
   * keyboard is, or in `target`.
   *
   * @param {{ target?: Target, keys: string[], pause: Pause }} data
   * @returns {Promise<object>}
   */
  async keys({ target, keys, pause }) {
    const el = target ? this.find(target) : focusedIn(this.document);
    const frame = this.frameAt(el);
    if (frame) return frame;
    const presses = keys.map(readPress);
    if (target && el) this.focus(el);
    const did = el && el !== this.document.body ? this.describe(el) : "the page";
    const file = await this.withoutFilePicker(async () => {
      for (const { key, held } of presses) {
        this.key(key, held);
        await pause(KEY_EVERY);
      }
    });
    return { did, ...(file ? { file } : {}) };
  },

  /**
   * Something chosen in a list (a select).
   *
   * @param {{ target: Target, options: string[] }} data `options`: by their
   *   words, or their values; several, where several can be
   * @returns {object}
   */
  select({ target, options }) {
    let el = /** @type {*} */ (this.find(target));
    if (el.localName === "option") el = el.closest("select") ?? el;
    if (el.localName === "label") el = el.control ?? el;
    if (el.localName !== "select")
      throw new Problem(`${this.describe(el)} isn't a list of the browser's: click it, then what's to be chosen.`);
    if (el.disabled) throw new Problem(`${this.describe(el)} is disabled.`);
    if (options.length > 1 && !el.multiple) throw new Problem(`${this.describe(el)} takes one choice.`);
    const all = [...el.options];
    const chosen = options.map((wanted) => {
      const said = tidy(wanted).toLowerCase();
      const found =
        all.find((option) => tidy(option.label) === tidy(wanted)) ??
        all.find((option) => option.value === wanted) ??
        all.find((option) => tidy(option.label).toLowerCase() === said) ??
        all.filter((option) => tidy(option.label).toLowerCase().includes(said)).find((_, __, few) => few.length === 1);
      if (!found || found.disabled)
        throw new Problem(
          `There's no "${short(wanted, 60)}" to choose. There is: ${all
            .filter((option) => !option.disabled)
            .slice(0, 60)
            .map((option) => quoted(short(option.label, 60)))
            .join(", ")}`,
        );
      return found;
    });
    this.focus(el);
    const win = /** @type {*} */ (this.contentWindow);
    natively(win, () => {
      if (el.multiple) for (const option of all) option.selected = chosen.includes(option);
      else el.selectedIndex = all.indexOf(chosen[0]);
      el.dispatchEvent(new win.Event("input", { bubbles: true, composed: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
    });
    return { did: this.describe(el) };
  },

  /**
   * A field of a form filled in, whatever it is: text typed, a choice made in
   * a list, a box checked or not ("true", "false").
   *
   * @param {{ target: Target, value: string }} data
   * @returns {Promise<object>}
   */
  async fill({ target, value }) {
    let el = /** @type {*} */ (this.find(target));
    if (el.localName === "label") el = el.control ?? el;
    if (el.localName === "select") return DOES.select.call(this, { target, options: [value] });
    const role = roleOf(el);
    if (role !== "checkbox" && role !== "radio" && role !== "switch")
      return DOES.type.call(this, { target, text: value });
    const wanted = /^(true|yes|on|checked)$/i.test(value.trim());
    const now = "checked" in el ? el.checked : el.getAttribute("aria-checked") === "true";
    if (now !== wanted) return DOES.click.call(this, { target });
    return { did: this.describe(el) };
  },

  /**
   * The page, or a part of it that scrolls, scrolled.
   *
   * @param {{ target?: Target, way: string, pages: number }} data `way`: "up",
   *   "down", "left", "right", "top", "bottom", or "it" (`target` brought into view)
   * @returns {object} where it is now
   */
  scroll({ target, way, pages }) {
    const win = this.contentWindow;
    const el = target ? (target.x !== undefined ? this.at(target.x, target.y ?? 0) : this.find(target)) : null;
    const frame = way === "it" ? null : this.frameAt(el);
    if (frame) return frame;
    if (way === "it") el?.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const across = way === "left" || way === "right";
    let box = /** @type {Element|null} */ (null);
    for (let up = el; up && up !== this.document.body && up !== this.document.documentElement; up = parentOf(up)) {
      const style = win.getComputedStyle(up);
      const room = across ? up.scrollWidth - up.clientWidth : up.scrollHeight - up.clientHeight;
      if (room > 1 && /auto|scroll|hidden/.test(across ? style.overflowX : style.overflowY)) {
        box = up;
        break;
      }
    }
    box ??= mainScroller(this.document, across);
    const root = !box || box === this.document.scrollingElement;
    const size = { across: root ? win.innerWidth : box.clientWidth, down: root ? win.innerHeight : box.clientHeight };
    const by = {
      up: { top: -size.down * pages },
      down: { top: size.down * pages },
      left: { left: -size.across * pages },
      right: { left: size.across * pages },
      top: { top: -1e7 },
      bottom: { top: 1e7 },
    }[way];
    if (by) (root ? win : box).scrollBy({ ...by, behavior: "instant" });
    const now = box ?? this.document.documentElement;
    return {
      at: Math.round(across ? now.scrollLeft : now.scrollTop),
      of: Math.max(0, across ? now.scrollWidth - size.across : now.scrollHeight - size.down),
      across,
    };
  },

  /**
   * Files put in a file field.
   *
   * @param {{ target: Target, files: File[] }} data
   * @returns {object}
   */
  upload({ target, files }) {
    let el = /** @type {*} */ (this.find(target));
    if (el.localName === "label") el = el.control ?? el;
    if (el.localName !== "input" || el.type !== "file") el = el.querySelector("input[type=file]") ?? el;
    if (el.localName !== "input" || el.type !== "file") throw new Problem(`${this.describe(el)} doesn't take files.`);
    if (files.length > 1 && !el.multiple) throw new Problem(`${this.describe(el)} takes one file.`);
    const win = /** @type {*} */ (this.contentWindow);
    natively(win, () => {
      el.mozSetFileArray(files);
      el.dispatchEvent(new win.Event("input", { bubbles: true, composed: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
    });
    return { did: this.describe(el) };
  },

  /**
   * A script run in the page, as one of its own: it has everything they have,
   * even what they declare with let and const. (Through Firefox's debugger,
   * as its own console's are: the page's rules on scripts, its CSP, are for
   * what's in the page.)
   *
   * @param {{ script: string, target?: Target, most?: number }} data `script`: an
   *   expression, or the inside of a function (which gives back what it
   *   returns); `target`: `element` in it; `most`: characters given back
   * @returns {Promise<{ text: string }>} what it gave back, as text
   */
  async script({ script, target, most = SCRIPT_MAX }) {
    const world = this.world();
    const page = lazy.debugger.makeGlobalObjectReference(this.contentWindow);
    const bindings = { element: page.makeDebuggeeValue(target ? this.find(target) : null) };
    // (It only ever throws here if it can't be read: what goes wrong as it runs is its promise's.)
    const run = (/** @type {string} */ code) => page.executeInGlobalWithBindings(code, bindings);
    let ran = run(`(async () => (${script}\n))()`);
    if (ran && "throw" in ran) ran = run(`(async () => {${script}\n})()`);
    if (!ran) throw new Problem("The script was stopped.");
    if ("throw" in ran)
      throw new Problem(`The script can't be read: ${short(errorText(ran.throw?.unsafeDereference?.()), 1000)}`);
    let value;
    try {
      value = await ran.return.unsafeDereference();
    } catch (error) {
      throw new Problem(`The script failed: ${short(errorText(error), 2000)}`);
    }
    if (!this.contentWindow) return { text: "(the page has gone)" };
    return { text: String(Cu.evalInSandbox(DESCRIBE, world)(value, most)) };
  },

  /**
   * What the page has said in its console, and its scripts' errors: Firefox
   * keeps them, for its own tools.
   *
   * @returns {{ said: Array<{ at: number, level: string, text: string, from: string }> }}
   */
  console() {
    /** @type {*} */
    const id = this.contentWindow.windowGlobalChild.innerWindowId; // (kept by the number, whatever its type says)
    const said = [];
    const describe = /** @type {*} */ (Cu.evalInSandbox(DESCRIBE, this.world()));
    const kept = Cc["@mozilla.org/consoleAPI-storage;1"].getService(Ci.nsIConsoleAPIStorage).getEvents(id);
    for (const each of kept.slice(-500)) {
      const texts = (each.arguments ?? []).map((/** @type {*} */ value) => {
        try {
          return String(describe(value, 2000));
        } catch {
          return "(something that can't be told)";
        }
      });
      said.push({
        at: Math.round(each.timeStamp / (each.timeStamp > 1e14 ? 1000 : 1)),
        level: String(each.level),
        text: texts.join(" "),
        from: each.filename ? `${each.filename}:${each.lineNumber}` : "",
      });
    }
    for (const message of Services.console.getMessageArray() ?? []) {
      if (!(message instanceof Ci.nsIScriptError) || message.innerWindowID !== id) continue;
      said.push({
        at: message.timeStamp,
        level: message.logLevel === Ci.nsIConsoleMessage.error ? "error" : "warn",
        text: message.errorMessage,
        from: message.sourceName ? `${message.sourceName}:${message.lineNumber}` : "",
      });
    }
    return { said: said.sort((a, b) => a.at - b.at) };
  },

  /**
   * What the frame has loaded, as the page itself can know it.
   *
   * @returns {{ requests: Array<{ url: string, kind: string, status: number, ms: number, bytes: number }> }}
   */
  requests() {
    const all = /** @type {PerformanceResourceTiming[]} */ (
      this.contentWindow.performance
        .getEntriesByType("navigation")
        .concat(this.contentWindow.performance.getEntriesByType("resource"))
    );
    return {
      requests: all.slice(-1000).map((each) => ({
        url: each.name,
        kind: each.entryType === "navigation" ? "page" : each.initiatorType,
        status: each.responseStatus ?? 0,
        ms: Math.round(each.duration),
        bytes: each.transferSize ?? 0,
      })),
    };
  },
};

// ---- What things are ----

/**
 * The outline's lines, from its pieces.
 *
 * @param {Piece[]} pieces
 * @param {boolean} usable only what can be used
 * @returns {OutlineLine[]}
 */
function linesOf(pieces, usable) {
  /** @type {OutlineLine[]} */
  const lines = [];
  /**
   * @param {Piece[]} some
   * @param {number} deep
   */
  const put = (some, deep) => {
    let text = "";
    const say = () => {
      const said = tidy(text);
      if (said && !usable) lines.push({ in: deep, text: `- text: ${said}` });
      text = "";
    };
    for (const piece of some) {
      if (typeof piece === "string") {
        text += piece;
        continue;
      }
      say();
      if (piece) thing(piece, deep);
    }
    say();
  };
  /**
   * @param {Thing} each
   * @param {number} deep
   */
  const thing = (each, deep) => {
    const can = USABLE.has(each.role);
    const only = textOnly(each.within);
    let line = `- ${each.role}`;
    if (each.name) line += ` ${quoted(each.name)}`;
    for (const mark of each.marks) line += ` [${mark}]`;
    if (each.ref) line += ` [ref=${each.ref}]`;
    if (each.says) line += `: ${each.says}`;
    // (A row of plain cells on one line.)
    if (!usable && each.role === "row" && each.within.length) {
      const cells = each.within.filter((piece) => piece && typeof piece === "object");
      const texts = cells.map((cell) => textOnly(/** @type {Thing} */ (cell).within));
      if (cells.length && texts.every((said) => said !== null)) {
        lines.push({ in: deep, text: `- row: ${texts.join(" | ")}` });
        return;
      }
    }
    if (usable) {
      if (can || each.frame !== null)
        lines.push({ in: 0, text: line, usable: can, ...(each.frame === null ? {} : { frame: each.frame }) });
      put(each.within, 0);
      return;
    }
    if (only !== null) {
      // (Nothing to say of it, and nothing in it: a list's bullet, a frame of a box.)
      if (!only && !each.name && !each.ref && !each.says) return;
      lines.push({
        in: deep,
        text: only ? `${line}${each.says ? " " : ": "}${only}` : line,
        usable: can,
        ...(each.frame === null ? {} : { frame: each.frame }),
      });
      return;
    }
    lines.push({ in: deep, text: line, usable: can });
    put(each.within, deep + 1);
  };
  put(pieces, 0);
  return lines;
}

/**
 * What `pieces` say, if they're only text; null if there's more to them.
 *
 * @param {Piece[]} pieces
 * @returns {string|null}
 */
function textOnly(pieces) {
  if (pieces.some((piece) => piece && typeof piece === "object")) return null;
  return tidy(pieces.map((piece) => piece ?? " ").join(""));
}

/**
 * An element's shadow root, the page's own or a browser's control's.
 *
 * @param {Element|null} el
 * @returns {ShadowRoot|null}
 */
function shadowOf(el) {
  const root = /** @type {*} */ (el)?.openOrClosedShadowRoot ?? null;
  return root && (typeof root.isUAWidget !== "function" || !root.isUAWidget()) ? root : null;
}

/**
 * What's in an element as it's shown: its shadow root's, with what's put in
 * its slots.
 *
 * @param {Element} el
 * @returns {Node[]}
 */
function childrenOf(el) {
  if (el.localName === "slot") {
    const put = /** @type {HTMLSlotElement} */ (el).assignedNodes?.({ flatten: true }) ?? [];
    if (put.length) return [...put];
  }
  return [...(shadowOf(el) ?? el).childNodes];
}

/**
 * The element an element is in, out of its shadow root too.
 *
 * @param {Element} el
 * @returns {Element|null}
 */
function parentOf(el) {
  return el.parentElement ?? /** @type {*} */ (el.getRootNode())?.host ?? null;
}

/**
 * Whether one of two is in the other, or it's the other's label.
 *
 * @param {Element} hit
 * @param {Element} el
 * @returns {boolean}
 */
function related(hit, el) {
  for (let up = /** @type {Element|null} */ (hit); up; up = parentOf(up)) if (up === el) return true;
  for (let up = /** @type {Element|null} */ (el); up; up = parentOf(up)) if (up === hit) return true;
  const label = hit.closest?.("label");
  return Boolean(label && /** @type {*} */ (label).control === el);
}

/**
 * Whether an element can be seen on the page.
 *
 * @param {Element} el
 * @returns {boolean}
 */
function isSeen(el) {
  if (!el.checkVisibility({ visibilityProperty: true })) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * What an element is, to a screen reader; null: nothing by itself.
 *
 * @param {Element} el
 * @returns {string|null}
 */
function roleOf(el) {
  const given = el.getAttribute("role")?.trim().split(/\s+/)[0]?.toLowerCase();
  if (given && given !== "presentation" && given !== "none" && given !== "generic") return given;
  const input = /** @type {HTMLInputElement} */ (el);
  switch (el.localName) {
    case "a":
      return el.hasAttribute("href") ? "link" : null;
    case "area":
      return el.hasAttribute("href") ? "link" : null;
    case "input":
      return input.type === "hidden" ? null : (INPUT_ROLES[input.type] ?? "textbox");
    case "select":
      return /** @type {*} */ (el).multiple || /** @type {*} */ (el).size > 1 ? "listbox" : "combobox";
    case "section":
      return el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby") ? "region" : null;
    case "form":
      return "form";
    case "img":
      return el.getAttribute("alt") === "" && !el.hasAttribute("aria-label") ? null : "img";
    case "svg":
      return el.hasAttribute("aria-label") || el.querySelector(":scope > title") ? "img" : null;
    case "table":
      return given ? null : "table"; // (one only for the page's looks says so)
  }
  return given ? null : (TAG_ROLES[el.localName] ?? null);
}

/**
 * What an element's called, to a screen reader.
 *
 * @param {Element} el
 * @param {string} role
 * @returns {string}
 */
function nameOf(el, role) {
  const by = el.getAttribute("aria-labelledby");
  if (by) {
    const root = /** @type {Document|ShadowRoot} */ (el.getRootNode());
    const said = tidy(
      by
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent ?? "")
        .join(" "),
    );
    if (said) return said;
  }
  const label = tidy(el.getAttribute("aria-label"));
  if (label) return label;
  const input = /** @type {HTMLInputElement} */ (el);
  if (el.localName === "input" && ["submit", "reset", "button"].includes(input.type))
    return tidy(input.value) || (input.type === "submit" ? "Submit" : input.type === "reset" ? "Reset" : "");
  const labels = [...(input.labels ?? [])]
    .map((each) => tidy(/** @type {HTMLElement} */ (each).innerText))
    .filter(Boolean);
  if (labels.length) return labels.join(" ");
  if (el.localName === "img" || el.localName === "area" || input.type === "image") {
    const alt = tidy(el.getAttribute("alt"));
    if (alt) return alt;
  }
  if (el.localName === "option") return tidy(/** @type {HTMLOptionElement} */ (el).label);
  if (el.localName === "svg") return tidy(el.querySelector(":scope > title")?.textContent);
  if (el.localName === "fieldset") return tidy(el.querySelector(":scope > legend")?.textContent);
  if (el.localName === "table") return tidy(/** @type {HTMLTableElement} */ (el).caption?.textContent);
  if (NAMED_BY_CONTENT.has(role)) {
    const said = tidy(/** @type {HTMLElement} */ (el).innerText ?? el.textContent);
    if (said) return said;
    // (A picture for a button: what it's called.)
    for (const inner of el.querySelectorAll("[aria-label], img[alt], svg > title, [title]")) {
      const its = tidy(
        inner.getAttribute("aria-label") ||
          inner.getAttribute("alt") ||
          (inner.localName === "title" ? inner.textContent : "") ||
          inner.getAttribute("title"),
      );
      if (its) return its;
    }
  }
  return tidy(el.getAttribute("title") || el.getAttribute("placeholder") || el.getAttribute("aria-placeholder"));
}

/**
 * How an element stands, a word for each: checked, disabled, its level...
 *
 * @param {Element} el
 * @param {string} role
 * @returns {string[]}
 */
function marksOf(el, role) {
  const any = /** @type {*} */ (el);
  const marks = [];
  const aria = (/** @type {string} */ name) => el.getAttribute(`aria-${name}`);
  if (role === "heading") marks.push(`level=${aria("level") ?? (/^h([1-6])$/.exec(el.localName)?.[1] || 2)}`);
  if (any.checked === true || aria("checked") === "true") {
    if (["checkbox", "radio", "switch", "menuitemcheckbox", "menuitemradio"].includes(role)) marks.push("checked");
  } else if (any.indeterminate === true || aria("checked") === "mixed") marks.push("partly checked");
  if (["date", "time", "datetime-local", "month", "week", "number", "range", "color"].includes(any.type))
    marks.push(any.type);
  if (any.disabled === true || aria("disabled") === "true") marks.push("disabled");
  else if (any.readOnly === true && role !== "button") marks.push("read-only");
  if (aria("expanded")) marks.push(aria("expanded") === "true" ? "expanded" : "collapsed");
  if (el.localName === "summary")
    marks.push(/** @type {HTMLDetailsElement} */ (el.parentElement)?.open ? "expanded" : "collapsed");
  if (aria("selected") === "true" || (role === "option" && any.selected === true)) marks.push("selected");
  if (aria("pressed") === "true") marks.push("pressed");
  if (aria("current") && aria("current") !== "false") marks.push("current");
  if (any.required === true) marks.push("required");
  if (any.validity && any.value && !any.validity.valid) marks.push("invalid");
  return marks;
}

/**
 * What's in a field, or where a link goes: "" for what says nothing more.
 *
 * @param {Element} el
 * @param {string} role
 * @returns {string}
 */
function saysOf(el, role) {
  const any = /** @type {*} */ (el);
  if (role === "link") {
    const to = String(any.href?.baseVal ?? any.href ?? "");
    return /^javascript:/i.test(to) ? "" : short(to, 300);
  }
  if (role === "iframe") return short(any.src, 300);
  if (role === "video" || role === "audio")
    return `${any.paused ? "paused" : "playing"} at ${Math.round(any.currentTime || 0)} of ${Math.round(any.duration || 0)} s`;
  if (el.localName === "select")
    return [...any.selectedOptions]
      .map((/** @type {HTMLOptionElement} */ option) => quoted(short(option.label, 80)))
      .join(", ");
  if (role === "progressbar" || role === "meter" || role === "slider" || role === "spinbutton") {
    const value = el.getAttribute("aria-valuetext") ?? el.getAttribute("aria-valuenow") ?? any.value;
    return value === undefined ? "" : short(value);
  }
  if (role === "file") return [...(any.files ?? [])].map((file) => quoted(short(file.name, 80))).join(", ");
  if (canType(el) && "value" in el) {
    if (!any.value) return "";
    return isSecret(any) ? "(filled in, not shown)" : quoted(short(any.value, 500));
  }
  return "";
}

/**
 * Whether what's in a field is kept to the page: a password, a card's number.
 *
 * @param {HTMLInputElement} field
 * @returns {boolean}
 */
function isSecret(field) {
  if (field.type === "password" || /** @type {*} */ (field).hasBeenTypePassword) return true;
  const kinds = String(field.getAttribute("autocomplete") ?? "").toLowerCase();
  return /\b(cc-(number|csc|exp(-month|-year)?)|current-password|new-password|one-time-code)\b/.test(kinds);
}

/**
 * Whether an element is one to type in.
 *
 * @param {*} el
 * @returns {boolean}
 */
function canType(el) {
  if (!el) return false;
  if (el.localName === "textarea" || el.isContentEditable) return true;
  return (
    el.localName === "input" &&
    !["button", "submit", "reset", "image", "checkbox", "radio", "file", "hidden"].includes(el.type)
  );
}

/**
 * What has the keyboard in a document, however deep in shadow roots.
 *
 * @param {Document} doc
 * @returns {Element|null}
 */
function focusedIn(doc) {
  let el = doc.activeElement;
  while (shadowOf(el)?.activeElement) el = shadowOf(el).activeElement;
  return el;
}

/**
 * What scrolls when nothing's said to: the page; or, for a page that's as
 * tall as the window with everything in a box of its own, the biggest box.
 *
 * @param {Document} doc
 * @param {boolean} across
 * @returns {Element|null}
 */
function mainScroller(doc, across) {
  const root = doc.scrollingElement ?? doc.documentElement;
  const win = /** @type {Window} */ (doc.defaultView);
  if (!root || (across ? root.scrollWidth - win.innerWidth : root.scrollHeight - win.innerHeight) > 1) return root;
  let best = /** @type {Element|null} */ (null);
  let most = 0;
  for (const point of [
    [0.5, 0.5],
    [0.5, 0.25],
    [0.75, 0.5],
    [0.25, 0.5],
  ]) {
    for (let el = doc.elementFromPoint(win.innerWidth * point[0], win.innerHeight * point[1]); el; el = parentOf(el)) {
      const room = across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
      const style = win.getComputedStyle(el);
      if (room < 2 || !/auto|scroll/.test(across ? style.overflowX : style.overflowY)) continue;
      const size = el.clientWidth * el.clientHeight;
      if (size > most) {
        most = size;
        best = el;
      }
    }
  }
  return best ?? root;
}

/**
 * A press as it's written ("Control+Shift+K"), read.
 *
 * @param {string} press
 * @returns {{ key: string, held: Record<string, boolean> }}
 */
function readPress(press) {
  // (The last is the key, a "+" too: "Control++".)
  const parts = press.length > 1 ? press.split(/\+(?!$)/) : [press];
  const last = parts.pop() ?? "";
  /** @type {Record<string, boolean>} */
  const held = {};
  for (const part of parts) {
    const name = MODIFIERS[part.trim().toLowerCase()];
    if (!name) throw new Problem(`There's no key ${short(part, 40)} to hold: Control, Shift, Alt or Meta.`);
    held[name] = true;
  }
  const key = [...last].length === 1 && !/\p{Co}/u.test(last) ? last : KEYS[last.trim().toLowerCase()];
  if (!key)
    throw new Problem(
      `There's no key ${short(last, 40)}: a character, or Enter, Tab, Escape, Backspace, Delete, Home, End, PageUp, PageDown, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Space or F1 to F12.`,
    );
  // (What the person has copied is theirs: neither read into a page, nor written over.)
  const ctrl = held.ctrlKey || held.metaKey;
  if (
    (ctrl && (/^[cvx]$/i.test(key) || key === KEYS.insert)) ||
    (held.shiftKey && (key === KEYS.insert || key === KEYS.delete))
  )
    throw new Problem("The clipboard is the user's own: use type_text to put text in, and read_page to take it out.");
  return { key: held.ctrlKey || held.altKey || held.metaKey ? key.toLowerCase() : key, held };
}

/**
 * The keys held as a click has them, in bits.
 *
 * @param {*} win
 * @param {string[]} names
 * @returns {number}
 */
function modifierBits(win, names) {
  const utils = win.windowUtils;
  /** @type {Record<string, number>} */
  const bits = {
    ctrlKey: utils.MODIFIER_CONTROL,
    shiftKey: utils.MODIFIER_SHIFT,
    altKey: utils.MODIFIER_ALT,
    metaKey: utils.MODIFIER_META,
  };
  return names.reduce((sum, name) => sum | (bits[MODIFIERS[name.toLowerCase()]] ?? 0), 0);
}

/**
 * An error of a page's script, in words.
 *
 * @param {*} error
 * @returns {string}
 */
function errorText(error) {
  try {
    return String(error);
  } catch {
    return "an error that can't be told";
  }
}

/**
 * Something done as an event of the person's would do it: what the page's
 * scripts put off (promises) runs as it would then. (A message from the browser
 * holds that back till it's all done; Firefox's Marionette does the same.)
 *
 * @template T
 * @param {*} win
 * @param {() => T} act
 * @returns {T}
 */
function natively(win, act) {
  const utils = win.windowUtils;
  const level = utils.microTaskLevel;
  utils.microTaskLevel = 0;
  try {
    return act();
  } finally {
    utils.microTaskLevel = level;
  }
}
