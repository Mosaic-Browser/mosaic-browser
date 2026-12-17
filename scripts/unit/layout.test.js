/**
 * @file
 * Splits: the layout's tree of panes (modules/core/layout.sys.mjs), and the
 * ready-made ones (snap-layouts.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const { Layout } = ours('modules/core/layout.sys.mjs');
const { SNAP_LAYOUTS, zoneCount } = ours('modules/core/snap-layouts.sys.mjs');

const AREA = { x: 10, y: 20, width: 1200, height: 800 };
const GAP = 8;
const MIN = { width: 280, height: 160 };

/**
 * Checks that a layout's panes and dividers fill an area: none outside it,
 * no two over one another, and nothing of it left over.
 *
 * @param {object} computed Layout.compute's
 * @param {object} area
 */
function fills({ panes, dividers }, area) {
  const all = [...panes, ...dividers].map((one) => one.rect);
  for (const r of all) {
    assert.ok(r.width >= 0 && r.height >= 0, `less than nothing: ${JSON.stringify(r)}`);
    assert.ok(r.x >= area.x && r.x + r.width <= area.x + area.width, `outside, across: ${JSON.stringify(r)}`);
    assert.ok(r.y >= area.y && r.y + r.height <= area.y + area.height, `outside, down: ${JSON.stringify(r)}`);
  }
  all.forEach((a, i) => {
    for (const b of all.slice(i + 1)) {
      const apart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
      assert.ok(apart, `over one another: ${JSON.stringify(a)} ${JSON.stringify(b)}`);
    }
  });
  const filled = all.reduce((sum, r) => sum + r.width * r.height, 0);
  assert.equal(filled, area.width * area.height);
}

test('a new layout is one pane with the tab, focused', () => {
  const layout = new Layout('t1');
  assert.equal(layout.isSplit, false);
  assert.deepEqual(layout.tabs(), ['t1']);
  assert.equal(layout.focusedPane.active, 't1');
  assert.deepEqual(layout.compute(AREA, GAP).panes[0].rect, AREA);
});

test('a pane split: the new one is focused, after it or before', () => {
  const layout = new Layout('t1');
  const first = layout.focusedPaneId;
  const right = layout.split(first, 'row', 't2');
  assert.equal(layout.focusedPaneId, right.id);
  assert.deepEqual(layout.tabs(), ['t1', 't2']);
  layout.split(first, 'column', 't3', { before: true });
  assert.deepEqual(layout.tabs(), ['t3', 't1', 't2']);
  assert.equal(layout.split('no such pane', 'row', 't4'), null);
  assert.deepEqual(layout.tabs(), ['t3', 't1', 't2']);
});

test('a pane removed: the one beside it has its room, and the focus if it had it', () => {
  const layout = new Layout('t1');
  const first = layout.focusedPaneId;
  const second = layout.split(first, 'row', 't2');
  const third = layout.split(second.id, 'column', 't3');
  assert.equal(layout.remove(third.id), true);
  assert.equal(layout.focusedPaneId, second.id);
  assert.equal(layout.remove(second.id), true);
  assert.equal(layout.isSplit, false);
  assert.equal(layout.remove(first), false, 'the last pane went');
  assert.deepEqual(layout.tabs(), ['t1']);
});

test('a tab taken out of a pane: the next is shown, else the one before, else none', () => {
  const layout = new Layout('a');
  const pane = layout.focusedPane;
  layout.addTab(pane.id, 'c');
  layout.addTab(pane.id, 'b', 'a');
  assert.deepEqual(pane.tabs, ['a', 'b', 'c']);
  assert.equal(pane.active, 'b');
  layout.removeTab('b');
  assert.equal(pane.active, 'c');
  layout.removeTab('c');
  assert.equal(pane.active, 'a');
  layout.removeTab('a');
  assert.equal(pane.active, null);
  assert.equal(layout.removeTab('a'), null);
});

test('a divider moved stays between a tenth and nine tenths, and leaves each pane its least', () => {
  const layout = new Layout('t1');
  layout.split(layout.focusedPaneId, 'row', 't2');
  const { id } = layout.root;
  layout.setRatio(id, 0);
  assert.equal(layout.root.ratio, 0.1);
  layout.setRatio(id, 1);
  assert.equal(layout.root.ratio, 0.9);
  layout.setRatio(id, 0, { span: AREA, gap: GAP, min: MIN });
  assert.equal(layout.compute(AREA, GAP, MIN).panes[0].rect.width, MIN.width);
  layout.setRatio(id, 1, { span: AREA, gap: GAP, min: MIN });
  assert.equal(layout.compute(AREA, GAP, MIN).panes[1].rect.width, MIN.width);
});

test('a split is refused where a pane would be under its least', () => {
  const layout = new Layout('t1');
  const id = layout.focusedPaneId;
  const just = { width: 2 * MIN.width + GAP, height: MIN.height };
  assert.equal(layout.canSplit(id, 'row', just, GAP, MIN), true);
  assert.equal(layout.canSplit(id, 'row', { ...just, width: just.width - 1 }, GAP, MIN), false);
  assert.equal(layout.canSplit(id, 'column', just, GAP, MIN), false);
  assert.equal(layout.canSplit('no such pane', 'row', AREA, GAP, MIN), false);
});

test('the pane beside one, each way', () => {
  const { tree } = SNAP_LAYOUTS.find((l) => l.id === 'quarters');
  const { layout, zones } = Layout.fromTemplate(tree, (zone) => `t${zone}`, 0);
  const { panes } = layout.compute(AREA, GAP);
  const beside = (zone) =>
    ['left', 'up', 'right', 'down'].map((way) =>
      zones.findIndex((p) => p.id === layout.neighbor(zones[zone].id, way, panes)),
    );
  assert.deepEqual(beside(0), [-1, -1, 1, 2]);
  assert.deepEqual(beside(3), [2, 1, -1, -1]);
});

test('right to left, a row is mirrored and a column is not', () => {
  const layout = new Layout('t1');
  layout.split(layout.focusedPaneId, 'row', 't2');
  layout.setRatio(layout.root.id, 0.25);
  const [first, second] = layout.compute(AREA, GAP, null, true).panes;
  assert.ok(first.rect.x > second.rect.x);
  assert.equal(first.rect.width, layout.compute(AREA, GAP).panes[0].rect.width);
  const down = new Layout('t1');
  down.split(down.focusedPaneId, 'column', 't2');
  assert.deepEqual(down.compute(AREA, GAP, null, true).panes, down.compute(AREA, GAP).panes);
});

test('however a layout is split, its panes fill the window, and it comes back from a template as it was', () => {
  // (Not by chance: the same every run, so one that fails fails again.)
  let seed = 7;
  const next = (below) => (seed = (seed * 48271) % 2147483647) % below;
  for (let round = 0; round < 200; round++) {
    const layout = new Layout('t0');
    for (let step = 1; step <= 8; step++) {
      const panes = layout.panes();
      const pane = panes[next(panes.length)];
      if (next(4) === 0) layout.remove(pane.id);
      else layout.split(pane.id, next(2) ? 'row' : 'column', `r${round}s${step}`, { before: next(2) === 0 });
      if (layout.isSplit) layout.setRatio(layout.root.id, next(100) / 100);
      assert.ok(layout.focusedPane, 'no pane is focused');
      fills(layout.compute(AREA, GAP), AREA);
      fills(layout.compute(AREA, GAP, null, true), AREA);
    }
    const { tree, zones } = layout.toTemplate();
    const again = Layout.fromTemplate(tree, (zone) => zones[zone].active, 0).layout;
    const places = (one) => one.compute(AREA, GAP).panes.map(({ tabId, rect }) => ({ tabId, rect }));
    assert.deepEqual(places(again), places(layout));
  }
});

test('each ready-made layout has every zone once, counted from 0', () => {
  for (const { id, tree } of SNAP_LAYOUTS) {
    const zones = [];
    const walk = (node) => (typeof node === 'number' ? zones.push(node) : [node.a, node.b].forEach(walk));
    walk(tree);
    const counted = Array.from({ length: zoneCount(tree) }, (_, i) => i);
    assert.deepEqual(zones.sort(), counted, id);
    fills(Layout.fromTemplate(tree, (zone) => `t${zone}`, 0).layout.compute(AREA, GAP), AREA);
  }
});
