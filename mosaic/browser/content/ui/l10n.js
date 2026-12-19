// @ts-check
/**
 * @file
 * What a page's (or a view's) script writes, in the user's language, from
 * the same Fluent files its HTML takes its own from (its <link
 * rel="localization">s; modules/L10n.sys.mjs). Loaded after them.
 *   t(id, args): the text (the id itself if it says nothing: a mistake,
 *     shown so). Each arg kept apart from what's around it where it needs
 *     to be (U+2068, U+2069), as modules/L10n.sys.mjs has it: Fluent in
 *     Firefox doesn't.
 *   tNodes(id, args): the same as what to put in an element, with nodes
 *     given as some args ({ site: span }) in their places, wherever the
 *     language puts them: el.replaceChildren(...tNodes(...)).
 */
{
  const files = [...document.querySelectorAll('link[rel="localization"]')].map((link) => link.getAttribute('href'));
  const l10n = new Localization(files, true);
  // (Any with right-to-left letters, and all in a right-to-left language;
  // never a single word or number, which a message may choose its words by.)
  const RIGHT_TO_LEFT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]/u;
  const ONE_WORD = /^[\w-]*$/;
  /**
   * `args` with each one that's text kept apart from what's around it (between
   * U+2068 and U+2069) where it needs to be: any with right-to-left letters,
   * and all of them in a right-to-left language; never a single word or number.
   *
   * @param {Record<string, *>|null} args
   * @returns {Record<string, *>|undefined} undefined for none
   */
  const isolated = (args) => {
    if (!args) return undefined;
    const rtl = window.Services?.locale.isAppLocaleRTL ?? document.dir === 'rtl';
    /** @type {Record<string, *>} */
    const out = {};
    for (const [name, value] of Object.entries(args)) {
      out[name] =
        typeof value === 'string' && !ONE_WORD.test(value) && (rtl || RIGHT_TO_LEFT.test(value))
          ? `\u2068${value}\u2069`
          : value;
    }
    return out;
  };
  /**
   * The text of `id` in the user's language, with `args` in their places; `id`
   * itself if it says nothing (a mistake, shown so).
   *
   * @param {string} id a message's, in the Fluent files the page links
   * @param {Record<string, *>|null} [args=null]
   * @returns {string}
   */
  window.t = (id, args = null) => l10n.formatValueSync(id, isolated(args)) ?? id;
  /**
   * The text of `id` as what to put in an element: its pieces, with the nodes
   * given as some of `args` in their places, wherever the language puts them.
   *
   * @param {string} id a message's, in the Fluent files the page links
   * @param {Record<string, *>} [args={}] a Node, or as for t
   * @returns {(string|Node)[]} for el.replaceChildren(...)
   */
  window.tNodes = (id, args = {}) => {
    /** @type {Node[]} */
    const nodes = [];
    /** @type {Record<string, *>} */
    const marked = {};
    for (const [name, value] of Object.entries(args)) {
      if (value instanceof Node) {
        marked[name] = `\uE000${nodes.length}\uE001`;
        nodes.push(value);
      } else marked[name] = value;
    }
    return window
      .t(id, marked)
      .split(/\uE000(\d+)\uE001/)
      .map((part, i) => (i % 2 ? nodes[Number(part)] : part))
      .filter((part) => part !== '');
  };
}
