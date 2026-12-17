// @ts-check
/**
 * @file
 * Pane layout: a binary tree of splits whose leaves are panes. Each pane holds
 * its own list of tabs and shows the active one. Engine-neutral.
 */

/**
 * @typedef {{ x: number, y: number, width: number, height: number }} Rect px
 */
/**
 * @typedef {{ width: number, height: number }} Size px
 */
/**
 * Which way a split's two sides are: side by side, or one above the other.
 *
 * @typedef {"row"|"column"} Direction
 */
/**
 * A pane: a leaf of the tree.
 *
 * @typedef {object} Pane
 * @property {"pane"} type
 * @property {string} id
 * @property {string[]} tabs its tabs' ids
 * @property {string|null} active the one it shows; null if it has none
 * @property {boolean} [barSticky] its bar to be pinned as it's made
 */
/**
 * A split: two sides, each a pane or a split of its own.
 *
 * @typedef {object} Split
 * @property {"split"} type
 * @property {string} id
 * @property {Direction} dir
 * @property {number} ratio the first side's share, 0 to 1
 * @property {LayoutNode} a the first side
 * @property {LayoutNode} b
 */
/** @typedef {Pane|Split} LayoutNode */
/**
 * A layout's shape without its tabs (snap-layouts.sys.mjs, or a split saved):
 * a zone's number, or a split of two.
 *
 * @typedef {number|TemplateSplit} Template
 */
/**
 * @typedef {object} TemplateSplit
 * @property {Direction} dir
 * @property {number} ratio
 * @property {Template} a
 * @property {Template} b
 */
/**
 * A pane where it's to be drawn (compute).
 *
 * @typedef {{ id: string, tabId: string|null, rect: Rect }} ComputedPane
 */
/**
 * The gap between a split's two sides, where it's dragged (compute). `span`:
 * the split's own rectangle; `mirror`: laid out right to left.
 *
 * @typedef {{ splitId: string, dir: Direction, rect: Rect, span: Rect, mirror?:
 *   boolean }} Divider
 */

let nextId = 1;
/**
 * A new id: `prefix` and the next number (one count for panes and splits
 * alike).
 *
 * @param {string} prefix
 * @returns {string}
 */
const newId = (prefix) => `${prefix}${nextId++}`;

const MIN_RATIO = 0.1;
const MAX_RATIO = 0.9;

/**
 * A new pane holding one tab, which it shows.
 *
 * @param {string} tabId
 * @returns {Pane}
 */
const newPane = (tabId) => ({ type: "pane", id: newId("p"), tabs: [tabId], active: tabId });

/**
 * A layout: its tree (`root`) of splits whose leaves are panes, and which pane
 * is focused (`focusedPaneId`).
 */
class Layout {
  /**
   * A layout of one pane, focused, holding `tabId`.
   *
   * @param {string} tabId
   */
  constructor(tabId) {
    /** @type {LayoutNode} */
    this.root = newPane(tabId);
    this.focusedPaneId = this.root.id;
  }

  /**
   * Build a layout from a snap template (see snap-layouts.js). `tabForZone`
   * gives the tab for each zone; returns the layout and its panes by zone.
   *
   * @param {Template} tree
   * @param {(zone: number) => string} tabForZone gives the tab's id
   * @param {number} focusZone the zone whose pane is focused
   * @returns {{ layout: Layout, zones: Pane[] }} zones[n]: the pane in zone n
   */
  static fromTemplate(tree, tabForZone, focusZone) {
    /** @type {Pane[]} */
    const zones = [];
    /**
     * @param {Template} node
     * @returns {LayoutNode}
     */
    const build = (node) => {
      if (typeof node === "number") return (zones[node] = newPane(tabForZone(node)));
      return { type: "split", id: newId("s"), dir: node.dir, ratio: node.ratio, a: build(node.a), b: build(node.b) };
    };
    const layout = Object.create(Layout.prototype);
    layout.root = build(tree);
    layout.focusedPaneId = zones[focusZone].id;
    return { layout, zones };
  }

  /**
   * The other way round: this layout as a template, its panes numbered in
   * tree order as zones (`zones[n]` is the pane in zone n). For saving a
   * split to open again later.
   *
   * @returns {{ tree: Template, zones: Pane[] }}
   */
  toTemplate() {
    /** @type {Pane[]} */
    const zones = [];
    /**
     * @param {LayoutNode} node
     * @returns {Template}
     */
    const walk = (node) => {
      if (node.type === "pane") return zones.push(node) - 1;
      return { dir: node.dir, ratio: node.ratio, a: walk(node.a), b: walk(node.b) };
    };
    return { tree: walk(this.root), zones };
  }

  /**
   * The panes under `node` (all of them, by default), in tree order: each
   * split's first side, then its second. Added to `out`.
   *
   * @param {LayoutNode} [node=this.root]
   * @param {Pane[]} [out=[]]
   * @returns {Pane[]} `out`
   */
  panes(node = this.root, out = []) {
    if (node.type === "pane") out.push(node);
    else {
      this.panes(node.a, out);
      this.panes(node.b, out);
    }
    return out;
  }

  /**
   * Whether there's more than one pane.
   *
   * @type {boolean}
   */
  get isSplit() {
    return this.root.type === "split";
  }

  /**
   * Every tab's id, pane by pane in tree order.
   *
   * @returns {string[]}
   */
  tabs() {
    return this.panes().flatMap((p) => p.tabs);
  }

  /**
   * The pane with that id; null if there's none.
   *
   * @param {string} id
   * @returns {Pane|null}
   */
  pane(id) {
    return this.panes().find((p) => p.id === id) ?? null;
  }

  /**
   * The pane `tabId` is in; null if it's in none.
   *
   * @param {string} tabId
   * @returns {Pane|null}
   */
  paneForTab(tabId) {
    return this.panes().find((p) => p.tabs.includes(tabId)) ?? null;
  }

  /**
   * The focused pane.
   *
   * @type {Pane|null}
   */
  get focusedPane() {
    return this.pane(this.focusedPaneId);
  }

  /**
   * Split a pane in two and focus the new half, which starts with one tab.
   * 'row' puts it to the right, 'column' puts it below; `before`, to the
   * left or above.
   *
   * @param {string} paneId
   * @param {Direction} dir
   * @param {string} tabId the new half's tab
   * @param {object} [options={}]
   * @param {boolean} [options.before=false]
   * @returns {Pane|null} the new pane; null if `paneId` is no pane
   */
  split(paneId, dir, tabId, { before = false } = {}) {
    const found = this._find(paneId);
    if (!found || found.node.type !== "pane") return null;
    const fresh = newPane(tabId);
    /** @type {Split} */
    const split = {
      type: "split",
      id: newId("s"),
      dir,
      ratio: 0.5,
      a: before ? fresh : found.node,
      b: before ? found.node : fresh,
    };
    this._replace(found.parent, found.node, split);
    this.focusedPaneId = fresh.id;
    return fresh;
  }

  /**
   * Remove a pane; its sibling takes over the space. The last pane can't go.
   *
   * @param {string} paneId
   * @returns {boolean} whether it went
   */
  remove(paneId) {
    const found = this._find(paneId);
    if (!found || !found.parent) return false;
    const { parent } = found;
    const sibling = parent.a === found.node ? parent.b : parent.a;
    this._replace(this._find(parent.id).parent, parent, sibling);
    if (this.focusedPaneId === paneId) this.focusedPaneId = this._firstPane(sibling).id;
    return true;
  }

  /**
   * `tabId` added to pane `paneId`, after `afterTabId` there (or at the end),
   * and shown. Nothing if there's no such pane.
   *
   * @param {string} paneId
   * @param {string} tabId
   * @param {string|null} [afterTabId=null]
   */
  addTab(paneId, tabId, afterTabId = null) {
    const pane = this.pane(paneId);
    if (!pane) return;
    const at = pane.tabs.indexOf(afterTabId);
    pane.tabs.splice(at === -1 ? pane.tabs.length : at + 1, 0, tabId);
    pane.active = tabId;
  }

  /**
   * Take a tab out of its pane. The pane shows its neighbour instead, and is
   * left empty if that was its only tab.
   *
   * @param {string} tabId
   * @returns {Pane|null} the pane it was in; null if it was in none
   */
  removeTab(tabId) {
    const pane = this.paneForTab(tabId);
    if (!pane) return null;
    const index = pane.tabs.indexOf(tabId);
    pane.tabs.splice(index, 1);
    if (pane.active === tabId) pane.active = pane.tabs[index] ?? pane.tabs[index - 1] ?? null;
    return pane;
  }

  /**
   * `span`: the split's rectangle as computed; `min` ({ width, height }):
   * the least a pane may be, which the ratio's kept to where there's room.
   *
   * @param {string} splitId
   * @param {number} ratio the first side's share, kept between 0.1 and 0.9
   * @param {object} [options={}]
   * @param {Rect|null} [options.span=null]
   * @param {number} [options.gap=0] px between the two sides
   * @param {Size|null} [options.min=null]
   */
  setRatio(splitId, ratio, { span = null, gap = 0, min = null } = {}) {
    const found = this._find(splitId);
    if (!found || found.node.type !== "split") return;
    let lo = MIN_RATIO;
    let hi = MAX_RATIO;
    if (span && min) {
      const node = found.node;
      const along = node.dir === "row" ? "width" : "height";
      const avail = Math.max(0, span[along] - gap);
      const need = [this.minSize(node.a, gap, min)[along], this.minSize(node.b, gap, min)[along]];
      if (avail > 0 && need[0] + need[1] <= avail) {
        lo = Math.max(lo, need[0] / avail);
        hi = Math.min(hi, 1 - need[1] / avail);
      }
    }
    found.node.ratio = Math.min(hi, Math.max(lo, ratio));
  }

  /**
   * The least room `node` takes (`min`: a pane's), its panes and the gaps
   * between them. `splitting` ({ paneId, dir }): as if that pane were split.
   *
   * @param {LayoutNode} node
   * @param {number} gap px
   * @param {Size} min
   * @param {{ paneId: string, dir: Direction }|null} [splitting=null]
   * @returns {Size}
   */
  minSize(node, gap, min, splitting = null) {
    if (node.type === "pane") {
      if (splitting?.paneId !== node.id) return { width: min.width, height: min.height };
      return splitting.dir === "row"
        ? { width: 2 * min.width + gap, height: min.height }
        : { width: min.width, height: 2 * min.height + gap };
    }
    const a = this.minSize(node.a, gap, min, splitting);
    const b = this.minSize(node.b, gap, min, splitting);
    return node.dir === "row"
      ? { width: a.width + gap + b.width, height: Math.max(a.height, b.height) }
      : { width: Math.max(a.width, b.width), height: a.height + gap + b.height };
  }

  /**
   * Whether pane `paneId` split `dir` leaves every pane its `min` in `area`.
   *
   * @param {string} paneId
   * @param {Direction} dir
   * @param {Size} area
   * @param {number} gap px
   * @param {Size} min
   * @returns {boolean} false if there's no such pane too
   */
  canSplit(paneId, dir, area, gap, min) {
    if (!this.pane(paneId)) return false;
    const need = this.minSize(this.root, gap, min, { paneId, dir });
    return need.width <= area.width && need.height <= area.height;
  }

  /**
   * Every split under `node` (all of them, by default) shared out evenly
   * between its two sides.
   *
   * @param {LayoutNode} [node=this.root]
   */
  equalize(node = this.root) {
    if (node.type !== "split") return;
    node.ratio = 0.5;
    this.equalize(node.a);
    this.equalize(node.b);
  }

  /**
   * Resolve the tree into rectangles inside `area`, leaving `gap` pixels
   * between neighbours for the dividers; each pane at least `min` ({ width,
   * height }) where there's room for it (where there isn't, each side as
   * much short of it as the other). `mirror`: laid out right to left, each
   * row's first side on the right.
   *
   * @param {Rect} area
   * @param {number} gap
   * @param {Size|null} [min=null]
   * @param {boolean} [mirror=false]
   * @returns {{ panes: ComputedPane[], dividers: Divider[] }}
   */
  compute(area, gap, min = null, mirror = false) {
    /**
     * @param {Split} node
     * @param {number} avail px for its two sides together
     * @param {"width"|"height"} along
     * @returns {number} px for the first
     */
    const fit = (node, avail, along) => {
      const first = Math.round(avail * node.ratio);
      if (!min) return first;
      const lo = this.minSize(node.a, gap, min)[along];
      const need = this.minSize(node.b, gap, min)[along];
      if (lo + need > avail) return Math.round((avail * lo) / (lo + need));
      return Math.min(avail - need, Math.max(lo, first));
    };
    /** @type {ComputedPane[]} */
    const panes = [];
    /** @type {Divider[]} */
    const dividers = [];
    /**
     * Each split shares out its rectangle between its two sides (and the gap
     * between, a divider); each pane takes what it's given.
     *
     * @param {LayoutNode} node
     * @param {Rect} r
     */
    const walk = (node, r) => {
      if (node.type === "pane") {
        panes.push({ id: node.id, tabId: node.active, rect: r });
        return;
      }
      if (node.dir === "row") {
        const avail = Math.max(0, r.width - gap);
        const first = fit(node, avail, "width");
        const second = avail - first;
        const [ax, dx, bx] = mirror ? [r.x + second + gap, r.x + second, r.x] : [r.x, r.x + first, r.x + first + gap];
        walk(node.a, { x: ax, y: r.y, width: first, height: r.height });
        dividers.push({
          splitId: node.id,
          dir: "row",
          rect: { x: dx, y: r.y, width: gap, height: r.height },
          span: r,
          mirror,
        });
        walk(node.b, { x: bx, y: r.y, width: second, height: r.height });
      } else {
        const avail = Math.max(0, r.height - gap);
        const first = fit(node, avail, "height");
        walk(node.a, { x: r.x, y: r.y, width: r.width, height: first });
        dividers.push({
          splitId: node.id,
          dir: "column",
          rect: { x: r.x, y: r.y + first, width: r.width, height: gap },
          span: r,
        });
        walk(node.b, { x: r.x, y: r.y + first + gap, width: r.width, height: avail - first });
      }
    };
    walk(this.root, area);
    return { panes, dividers };
  }

  /**
   * The closest pane in a direction, judged from the computed pane rectangles.
   *
   * @param {string} paneId
   * @param {"left"|"right"|"up"|"down"} direction
   * @param {ComputedPane[]} computedPanes compute's `panes`
   * @returns {string|null} its id; null if there's none that way
   */
  neighbor(paneId, direction, computedPanes) {
    const from = computedPanes.find((p) => p.id === paneId);
    if (!from) return null;
    const c = center(from.rect);
    let best = null;
    let bestScore = Infinity;
    for (const p of computedPanes) {
      if (p.id === paneId) continue;
      const d = center(p.rect);
      const dx = d.x - c.x;
      const dy = d.y - c.y;
      const along = { left: -dx, right: dx, up: -dy, down: dy }[direction];
      if (!(along > 0)) continue;
      const across = direction === "left" || direction === "right" ? Math.abs(dy) : Math.abs(dx);
      const score = along + across * 2;
      if (score < bestScore) {
        best = p.id;
        bestScore = score;
      }
    }
    return best;
  }

  /**
   * The pane or split with that id, and the split it's in (null for the
   * root's): { node, parent }. Null if there's none. Looked for under `node`
   * (the whole tree, by default).
   *
   * @param {string} id
   * @param {LayoutNode} [node=this.root]
   * @param {Split|null} [parent=null] the split `node` is in
   * @returns {{ node: LayoutNode, parent: Split|null }|null}
   */
  _find(id, node = this.root, parent = null) {
    if (node.id === id) return { node, parent };
    if (node.type !== "split") return null;
    return this._find(id, node.a, node) ?? this._find(id, node.b, node);
  }

  /**
   * `newNode` put where `oldNode` is in `parent` (null: at the root).
   *
   * @param {Split|null} parent
   * @param {LayoutNode} oldNode
   * @param {LayoutNode} newNode
   */
  _replace(parent, oldNode, newNode) {
    if (!parent) this.root = newNode;
    else if (parent.a === oldNode) parent.a = newNode;
    else parent.b = newNode;
  }

  /**
   * The first pane under `node`, in tree order (itself, if it's one).
   *
   * @param {LayoutNode} node
   * @returns {Pane}
   */
  _firstPane(node) {
    return node.type === "pane" ? node : this._firstPane(node.a);
  }
}

/**
 * A rectangle's middle: { x, y }.
 *
 * @param {Rect} r
 * @returns {{ x: number, y: number }}
 */
function center(r) {
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}

export { Layout };
