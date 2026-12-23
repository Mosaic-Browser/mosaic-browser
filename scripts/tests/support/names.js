/**
 * @file
 * What the checks of long names share: names to show, two too long for any
 * place and two short, written left to right and right to left (`FOUR`);
 * whether they're shown right where they are (`keepsNames`); whether one among
 * our words is, or a web address (`ADDRESS`, `keepsBeginning`); and that
 * asked with the interface run each way (`bothWays`).
 *
 * `NAMES` is put first in a check's body, a string as the body is:
 *
 *   `${NAMES}
 *    // ... FOUR put where they're shown, in doc, then:
 *    await bothWays(doc, () => keepsNames('the list', doc, '.row .name'));`
 */
const NAMES = `
  const LONG = {
    ltr: Array(3).fill('Quarterly planning and research for the new garden shed, the greenhouse beside it and all that grows there').join(' '),
    rtl: Array(3).fill('تخطيط الربع الأول والبحث عن مشروع الحديقة الجديد في المدينة الكبيرة وكل ما ينمو فيها من الأشجار والزهور').join(' '),
  };
  const SHORT = { ltr: 'Work', rtl: 'عمل' };
  const FOUR = [LONG.ltr, LONG.rtl, SHORT.ltr, SHORT.rtl];
  const isLong = (name) => name.length > 20;
  // (By how it begins, a long one: some places take only so much of it. A file's has its type after it.)
  const isOf = (el, name) => {
    const text = el.firstChild?.nodeValue ?? '';
    return isLong(name) ? text.startsWith(name.slice(0, 20)) : text === name || text === name + '.txt';
  };
  // Each of the names (FOUR, or those given) shown by the elements the selector finds: a long one cut at its end,
  // not its beginning, a short one at the start of its place, as the interface runs.
  const keepsNames = async (what, root, selector, given = FOUR) => {
    const doc = root.ownerDocument ?? root;
    const way = doc.documentElement.dir;
    const showing = (name) => [...root.querySelectorAll(selector)].filter((el) => el.getClientRects().length && isOf(el, name));
    for (const name of given) {
      const about = what + ', the interface ' + way + ', “' + name.slice(0, 20) + '”: ';
      await until(() => showing(name).length, 10000).catch(() => expect(false, about + 'not shown'));
      for (const el of showing(name)) {
        const style = doc.defaultView.getComputedStyle(el);
        const outer = el.getBoundingClientRect();
        const left = outer.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
        const right = outer.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
        const range = doc.createRange();
        range.selectNodeContents(el);
        const all = range.getBoundingClientRect();
        range.setStart(el.firstChild, 0);
        range.setEnd(el.firstChild, 1);
        const first = range.getBoundingClientRect();
        if (isLong(name)) {
          expect(all.width > right - left + 1, about + 'not too long for its place, ' + Math.round(right - left) + ' wide');
          expect(first.left >= left - 1 && first.right <= right + 1, about + 'loses its beginning');
        } else {
          expect(Math.abs(way === 'rtl' ? right - all.right : all.left - left) < 2, about + 'not at the start of its place');
        }
      }
    }
  };
  const ADDRESS = 'https://example.com/pb-names/' + Array(12).fill('garden-planning').join('/');
  // A long text (a name among our words, an address), wherever it is in the elements the selector finds that have it
  // ('count' of them): cut at its end, not its beginning; and our words round it in sight, on the sides the interface
  // runs from and to.
  const keepsBeginning = async (what, root, selector, text, count = 1) => {
    const doc = root.ownerDocument ?? root;
    const way = doc.documentElement.dir;
    const about = what + ', the interface ' + way + ', “' + text.slice(0, 20) + '”: ';
    const showing = () => [...root.querySelectorAll(selector)].filter((el) => el.getClientRects().length && el.textContent.includes(text));
    await until(() => showing().length === count, 10000).catch(() => expect(false, about + showing().length + ' shown, not ' + count));
    const inside = (el) => {
      const style = doc.defaultView.getComputedStyle(el);
      const outer = el.getBoundingClientRect();
      return { left: outer.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft), right: outer.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight) };
    };
    for (const el of showing()) {
      const nodes = doc.createTreeWalker(el, 4); // (its text)
      while (!nodes.nextNode().nodeValue.includes(text));
      const node = nodes.currentNode;
      const at = node.nodeValue.indexOf(text);
      const place = (from, to) => {
        const range = doc.createRange();
        range.setStart(...from);
        range.setEnd(...to);
        return range.getBoundingClientRect();
      };
      const first = place([node, at], [node, at + 1]);
      const clips = [];
      for (let box = node.parentElement; ; box = box.parentElement) {
        if (box === el || doc.defaultView.getComputedStyle(box).overflowX !== 'visible') clips.push(inside(box));
        if (box === el) break;
      }
      const said = about + '“' + el.textContent.slice(0, 40) + '...” ';
      const [own] = clips;
      expect(place([node, at], [node, at + text.length]).width > own.right - own.left + 1, said + 'isn’t too long for its place');
      expect(clips.every((box) => first.left >= box.left - 1 && first.right <= box.right + 1), said + 'loses its beginning');
      const all = clips.at(-1);
      const before = place([el, 0], [node, at]);
      const after = place([node, at + text.length], [el, el.childNodes.length]);
      for (const [words, atStart] of [[before, true], [after, false]]) {
        if (!words.width) continue;
        expect(words.left >= all.left - 1 && words.right <= all.right + 1, said + 'our words ' + (atStart ? 'before' : 'after') + ' it are cut');
        const onLeft = words.right <= own.left + 1;
        expect(onLeft || words.left >= own.right - 1, said + 'our words lie over it');
        expect(onLeft === (atStart === (way === 'ltr')), said + 'our words ' + (atStart ? 'before' : 'after') + ' it are on the wrong side');
      }
    }
  };
  // What look() asks, with doc's interface right to left, then left to right (as it was, after).
  const bothWays = async (doc, look) => {
    const was = doc.documentElement.dir;
    try {
      for (const way of ['rtl', 'ltr']) {
        doc.documentElement.dir = way;
        await look(way);
      }
    } finally {
      doc.documentElement.dir = was;
    }
  };
`;

module.exports = { NAMES };
