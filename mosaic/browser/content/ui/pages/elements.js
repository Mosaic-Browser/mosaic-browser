// @ts-check
/**
 * @file
 * What our pages' scripts make their pages' elements with: one found by its
 * id, one made, a small icon drawn. Shared by the extensions, passwords and
 * welcome pages, loaded before each one's own script.
 */

/**
 * The page's element with the id `id`: what its HTML says it is (a button, a
 * text field), to the checker.
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));

/**
 * A new `tag` element, with the class `className` (if any) and `text` as its
 * text (if given).
 *
 * @template {keyof HTMLElementTagNameMap} Tag
 * @param {Tag} tag
 * @param {string} [className] none, or '': no class
 * @param {string|null} [text=null]
 * @returns {HTMLElementTagNameMap[Tag]} a button for 'button', and so on
 */
function element(tag, className, text = null) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== null) el.textContent = text;
  return el;
}

/**
 * A new `tag` element for a name (the user's own, a page's, an extension's),
 * not our words: it runs its own way, right to left or left to right, so one
 * too long keeps its beginning. (Its box as wide as its place, its stylesheet
 * has `text-align: match-parent`, for a short one to stay at the start.)
 *
 * @template {keyof HTMLElementTagNameMap} Tag
 * @param {Tag} tag
 * @param {string} className
 * @param {string} name
 * @returns {HTMLElementTagNameMap[Tag]}
 */
function nameElement(tag, className, name) {
  const el = element(tag, className, name);
  el.dir = 'auto';
  return el;
}

/**
 * A 16 by 16 icon drawn from `paths` (each a path's `d`).
 *
 * @param {string[]} paths
 * @param {string} [className] its class, if it has one
 * @returns {SVGElement}
 */
function svg(paths, className) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(SVG_NS, 'svg');
  el.setAttribute('viewBox', '0 0 16 16');
  if (className) el.setAttribute('class', className);
  el.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    el.append(path);
  }
  return el;
}
