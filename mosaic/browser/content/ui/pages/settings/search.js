// @ts-check
/**
 * @file
 * The settings page: its search. Every row whose words include all those typed,
 * in any section, with what matched marked.
 */

// Every row whose words (with its heading's and its section's) include all
// the words typed; the rest, and headings and cards left empty, are hidden.
// What matched is marked. Accents and case don't matter ("securite" finds
// "Sécurité", "bao mat" "Bảo mật"), case as the page's language has it
// (Turkish's dotted and dotless i alike, too).
const searchBox = $('search');
searchBox.addEventListener('input', () => {
  query = fold(searchBox.value.trim());
  search();
});

/**
 * `text` as the search compares it: lower case (as the page's language has it),
 * without accents, Turkish's dotless i as i.
 *
 * @param {string} text
 * @returns {string}
 */
function fold(text) {
  let lower;
  try {
    lower = text.toLocaleLowerCase(document.documentElement.lang || undefined);
  } catch {
    lower = text.toLowerCase();
  }
  return lower.normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
}
searchBox.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && searchBox.value) {
    clearSearch();
    event.preventDefault();
  }
});

/** The search emptied: the section that was open shows again, nothing marked. */
function clearSearch() {
  searchBox.value = '';
  query = '';
  search();
}

/**
 * Settings matching what's typed in the search box, across every section,
 * the words that matched marked; "nothing found" if none do.
 */
function search() {
  renderAdblockLists();
  unmark();
  for (const hidden of document.querySelectorAll('.hidden-by-search')) hidden.classList.remove('hidden-by-search');
  document.body.classList.toggle('searching', Boolean(query));
  const sections = [...document.querySelectorAll('section')];
  if (!query) {
    for (const s of sections) s.classList.toggle('shown', s.id === route.section);
    $('sites-list').hidden = route.section === 'sites' && Boolean(route.sub);
    $('site').hidden = !$('sites-list').hidden;
    $('nothing').hidden = true;
    showAdblockPage();
    return markFirst();
  }
  const words = query.split(/\s+/);
  $('site').hidden = true; // (the list of sites is searched instead)
  $('sites-list').hidden = false;
  showAdblockPage();
  let found = 0;
  for (const section of sections) {
    const title = fold(section.dataset.title);
    let inSection = 0;
    for (const card of section.querySelectorAll('.card')) {
      if (card.closest('[hidden]')) continue;
      const heading = headingOf(card);
      const around = `${title} ${fold(heading?.textContent ?? '')}`;
      let inCard = 0;
      for (const row of /** @type {NodeListOf<HTMLElement>} */ (card.querySelectorAll(':scope > .row'))) {
        const text = `${around} ${fold(`${row.textContent} ${row.dataset.keywords ?? ''}`)}`;
        const match = !row.hidden && !row.classList.contains('empty') && words.every((w) => text.includes(w));
        row.classList.toggle('hidden-by-search', !match);
        if (match) {
          inCard++;
          mark(row, words);
        }
      }
      card.classList.toggle('hidden-by-search', !inCard);
      heading?.classList.toggle('hidden-by-search', !inCard);
      const lead = card.previousElementSibling?.classList.contains('lead') ? card.previousElementSibling : null;
      lead?.classList.add('hidden-by-search');
      if (heading && inCard) mark(heading, words);
      inSection += inCard;
    }
    section.classList.toggle('shown', inSection > 0);
    found += inSection;
  }
  $('nothing').hidden = found > 0;
  $('nothing').textContent = t('settings-search-nothing', { query: searchBox.value.trim() });
  markFirst();
}

/** The first heading that shows, to go right under the search box. */
function markFirst() {
  for (const h of document.querySelectorAll('h2.first')) h.classList.remove('first');
  [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('section.shown h2'))]
    .find((h) => h.offsetParent !== null)
    ?.classList.add('first');
}

/**
 * The heading a card is under (the h2 or h3 before it); null if another card
 * comes first, or there's none.
 *
 * @param {Element} card
 * @returns {Element|null}
 */
function headingOf(card) {
  let at = card.previousElementSibling;
  while (at && at.tagName !== 'H2' && at.tagName !== 'H3') {
    if (at.classList.contains('card')) return null;
    at = at.previousElementSibling;
  }
  return at;
}

/**
 * Marks the words (folded) where they're found in an element's names and
 * descriptions, as they're written there.
 *
 * @param {Element} root a row, or an h2
 * @param {string[]} words folded
 */
function mark(root, words) {
  const targets = root.matches('h2') ? [root] : root.querySelectorAll('.name, .about');
  for (const target of targets) {
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    /** @type {Text[]} */
    const nodes = [];
    while (walker.nextNode()) nodes.push(/** @type {Text} */ (walker.currentNode));
    for (const node of nodes) {
      const text = node.nodeValue;
      // (Folded a character at a time, where each came from kept: folding
      // can change the length.)
      let folded = '';
      const from = [];
      for (let i = 0; i < text.length;) {
        const char = String.fromCodePoint(text.codePointAt(i));
        const f = fold(char);
        folded += f;
        for (let k = 0; k < f.length; k++) from.push(i);
        i += char.length;
      }
      from.push(text.length);
      const found = [];
      for (const w of words) {
        for (let at = folded.indexOf(w); at !== -1 && w; at = folded.indexOf(w, at + w.length))
          found.push([from[at], from[at + w.length]]);
      }
      if (!found.length) continue;
      found.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
      const parts = document.createDocumentFragment();
      let last = 0;
      for (let [start, end] of found) {
        if (start < last) continue;
        while (end < text.length && /\p{M}/u.test(text[end])) end++; // (an accent written after its letter goes with it)
        parts.append(text.slice(last, start), el('mark', '', text.slice(start, end)));
        last = end;
      }
      parts.append(text.slice(last));
      node.replaceWith(parts);
    }
  }
}

/** Every mark the search made taken away, the text as it was. */
function unmark() {
  for (const m of document.querySelectorAll('mark')) {
    const parent = m.parentNode;
    m.replaceWith(m.textContent);
    parent.normalize();
  }
}
