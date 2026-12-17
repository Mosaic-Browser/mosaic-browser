// @ts-check
/**
 * @file
 * Ready-made split layouts for the snap picker, like Windows' Snap Layouts.
 * A layout is a tree of splits whose leaves are zone numbers, counted in
 * reading order (left to right, then top to bottom). Engine-neutral. Each
 * one's `title` is its message's (`titleId`), in the interface's language.
 */
const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");

/** @typedef {import("./layout.sys.mjs").Template} Template */
/** @typedef {import("./layout.sys.mjs").TemplateSplit} TemplateSplit */
/**
 * @typedef {object} SnapLayout
 * @property {string} id
 * @property {string} titleId its message's
 * @property {TemplateSplit} tree
 * @property {string} [title] in the interface's language
 */

/**
 * A split side by side: `a` first, with `ratio` of the width, then `b` with the
 * rest.
 *
 * @param {number} ratio 0 to 1
 * @param {Template} a a split, or a zone's number
 * @param {Template} b
 * @returns {TemplateSplit}
 */
const row = (ratio, a, b) => ({ dir: "row", ratio, a, b });
/**
 * A split one above the other: `a` on top, with `ratio` of the height, and `b`
 * below with the rest.
 *
 * @param {number} ratio 0 to 1
 * @param {Template} a a split, or a zone's number
 * @param {Template} b
 * @returns {TemplateSplit}
 */
const column = (ratio, a, b) => ({ dir: "column", ratio, a, b });

/** @type {SnapLayout[]} */
const SNAP_LAYOUTS = [
  { id: "halves", titleId: "menus-snap-halves", tree: row(1 / 2, 0, 1) },
  { id: "wide-narrow", titleId: "menus-snap-wide-narrow", tree: row(2 / 3, 0, 1) },
  { id: "thirds", titleId: "menus-snap-thirds", tree: row(1 / 3, 0, row(1 / 2, 1, 2)) },
  { id: "main-stack", titleId: "menus-snap-main-stack", tree: row(1 / 2, 0, column(1 / 2, 1, 2)) },
  { id: "quarters", titleId: "menus-snap-quarters", tree: row(1 / 2, column(1 / 2, 0, 2), column(1 / 2, 1, 3)) },
  { id: "top-bottom", titleId: "menus-snap-top-bottom", tree: column(1 / 2, 0, 1) },
];
for (const l of SNAP_LAYOUTS) Object.defineProperty(l, "title", { get: () => L10n.t(l.titleId), enumerable: true });

/**
 * How many zones a layout's `tree` has.
 *
 * @param {Template} tree a split, or a zone's number
 * @returns {number}
 */
function zoneCount(tree) {
  return typeof tree === "number" ? 1 : zoneCount(tree.a) + zoneCount(tree.b);
}

export { SNAP_LAYOUTS, zoneCount };
