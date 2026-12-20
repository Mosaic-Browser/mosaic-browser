// @ts-check
/**
 * @file
 * The settings page: every release's notes (About: What's new), from the
 * releases on GitHub, each drawn from its Markdown as text.
 */

// Every release's notes (About: What's new), from the releases on GitHub,
// looked up once the card's in sight (Updates.sys.mjs: changelog), or
// again (Try again). The version this copy is open, and any newer; each
// drawn from its Markdown as text, nothing in it ever taken as HTML, only
// links to the releases' own GitHub pages (opened in a new tab), and
// without what every release says again (installing, known limits) or
// before its first heading but a quoted note (an experimental release's,
// say).
const SKIPPED_NOTES = /^(installing|known limits|what[’']s in it)\b/i;
const NOTES_INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
const NOTES_LINK = /^https:\/\/\S+$/i;
const NOTES_LINE_MOST = 2000; // letters of a line read for bold, code and links: a longer one is shown as it is (matching takes its length squared)
let changelogLoaded = false;
let changelogLoading = false;

/**
 * Every release's notes (About: What's new), looked up and drawn: the version
 * this copy is open, and any newer the update check's found signed. Nothing
 * while they're being looked up already; if they can't be had, that's said,
 * with Try again.
 *
 * @param {object} [options={}]
 * @param {boolean} [options.fresh=false] looked up again, not as they were last
 *   had
 */
async function loadChangelog({ fresh = false } = {}) {
  if (changelogLoading) return;
  changelogLoading = true;
  const status = $('changelog-status');
  $('changelog-retry').hidden = true;
  status.hidden = false;
  status.textContent = t('settings-changelog-loading');
  const answer = await settings.act('changelog', { fresh }).catch(/** @returns {null} */ () => null);
  changelogLoading = false;
  /** @type {ChangelogRelease[]|null} */
  const releases = Array.isArray(answer?.releases) ? answer.releases : null;
  if (!releases) {
    status.textContent = t('settings-changelog-failed');
    $('changelog-retry').hidden = false;
    return;
  }
  changelogLoaded = true;
  status.textContent = releases.length ? t('settings-changelog-english') : t('settings-changelog-none');
  // (Open: this copy's, and any newer; or, this copy not among them, the latest.)
  const mine = releases.findIndex((r) => r.current);
  // (A newer one is marked so, linked to, and open, only once the update
  // check's found it signed: anyone in the releases' account could put one
  // there, its notes saying to fetch it by hand.)
  const verified = (/** @type {ChangelogRelease} */ r) =>
    ['available', 'downloading', 'ready'].includes(lastUpdate?.state) && lastUpdate?.version === r.version;
  $('changelog-list').replaceChildren(
    ...releases.map((r, i) => {
      const newer = mine !== -1 && i < mine;
      const trusted = !newer || verified(r);
      return releaseEl(r, {
        open: trusted && (mine === -1 ? i === 0 : i <= mine),
        newer: newer && trusted,
        linked: trusted,
      });
    }),
  );
}

/**
 * One release of the changelog: its version, whether it's this copy's or a
 * newer one, its date, and its notes (links in them only to the releases' own
 * GitHub pages), with a link to its page there.
 *
 * @param {ChangelogRelease} release
 * @param {object} options
 * @param {boolean} options.open its notes showing
 * @param {boolean} options.newer marked as newer than this copy
 * @param {boolean} [options.linked=true] false: no link to its page, nor any in
 *   its notes
 * @returns {HTMLDetailsElement}
 */
function releaseEl(release, { open, newer, linked = true }) {
  const box = document.createElement('details');
  box.className = `release${release.current ? ' current' : ''}`;
  box.open = open;
  const summary = document.createElement('summary');
  summary.append(
    Object.assign(document.createElement('span'), { className: 'version', textContent: String(release.version ?? '') }),
  );
  if (release.current || newer) {
    summary.append(
      Object.assign(document.createElement('span'), {
        className: `tag${newer ? ' newer' : ''}`,
        textContent: t(newer ? 'settings-changelog-newer' : 'settings-changelog-this'),
      }),
    );
  }
  if (Number.isFinite(release.date)) {
    const date = new Date(release.date).toLocaleDateString(document.documentElement.lang || undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    summary.append(Object.assign(document.createElement('span'), { className: 'date', textContent: date }));
  }
  const notes = document.createElement('div');
  notes.className = 'notes';
  notes.dir = 'ltr'; // (they're in English)
  notes.append(renderNotes(release.notes));
  // (A link in the notes only to the releases' own GitHub pages, as its
  // page's is: anyone in that account could change the notes, which aren't
  // signed, to send people elsewhere. Any other is its words.)
  const repo = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\//.exec(`${release.page}/`)?.[0];
  for (const a of notes.querySelectorAll('a')) {
    // (And only to its releases there, the list or one's own page: not their
    // files, which anyone in that account could add, signed or not. Audit
    // S029.)
    const where = a.href.startsWith(repo ?? '\0') ? a.href.slice(repo.length) : null;
    if (!linked || where === null || !/^releases(\/(tag\/[^/?#]+)?)?\/?([?#].*)?$/.test(where))
      a.replaceWith(a.textContent);
  }
  const page = notesLink(t('settings-changelog-on-github'), release.page);
  page.classList.add('on-github');
  box.append(summary, notes);
  if (linked) box.append(page);
  return box;
}

/**
 * `markdown`, as the notes are written: headings, paragraphs, lists (in
 * lists), quotes, code; **bold**, `code` and [links](https://...) in them.
 * Text, every bit of it: elements only of ours.
 *
 * @param {string|undefined} markdown undefined: no notes
 * @returns {DocumentFragment}
 */
function renderNotes(markdown) {
  const out = document.createDocumentFragment();
  const lines = String(markdown ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  let section = null; // the heading over what's read (null: before the first)
  let skip = false;
  let paragraph = null;
  let quote = null;
  let lists = []; // the lists open, outermost first
  let code = null;
  const end = () => {
    paragraph = null;
    quote = null;
    lists = [];
  };
  for (const line of lines) {
    if (code) {
      if (/^\s*```/.test(line)) code = null;
      else code.textContent += `${line}\n`;
      continue;
    }
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (heading) {
      end();
      section = heading[1].trim();
      skip = SKIPPED_NOTES.test(section);
      if (!skip) out.append(element('h4', inlineNotes(section)));
      continue;
    }
    if (/^\s*```/.test(line)) {
      end();
      code = document.createElement('pre');
      if (!skip && section) out.append(code);
      continue;
    }
    if (!line.trim()) {
      end();
      continue;
    }
    const quoted = /^>\s?(.*)$/.exec(line);
    if (skip || (!section && !quoted)) continue;
    if (quoted) {
      if (!quote) {
        end();
        quote = document.createElement('blockquote');
        out.append(quote);
      } else quote.append(' ');
      quote.append(...inlineNotes(quoted[1]));
      continue;
    }
    const item = /^(\s*)[-*+]\s+(.*)$/.exec(line);
    if (item) {
      paragraph = null;
      const depth = Math.min(3, Math.floor(item[1].length / 2));
      while (lists.length > depth + 1) lists.pop();
      while (lists.length < depth + 1) {
        const list = document.createElement('ul');
        (lists.at(-1)?.lastElementChild ?? out).append(list);
        lists.push(list);
      }
      lists.at(-1).append(element('li', inlineNotes(item[2])));
      continue;
    }
    // (A list item's line carried on.)
    if (lists.length && /^\s+\S/.test(line)) {
      lists.at(-1).lastElementChild?.append(' ', ...inlineNotes(line.trim()));
      continue;
    }
    lists = [];
    if (!paragraph) {
      paragraph = document.createElement('p');
      out.append(paragraph);
    } else paragraph.append(' ');
    paragraph.append(...inlineNotes(line.trim()));
  }
  return out;
}

/**
 * A line of the notes as text and elements: **bold**, `code` and
 * [links](https://...) made, the rest as it's written (a link that isn't https
 * is its words). A line longer than `NOTES_LINE_MOST` is left as it is.
 *
 * @param {string} text
 * @param {number} [depth=0] how deep in bold this is: inside two, nothing more
 *   is made
 * @returns {(string|HTMLElement)[]}
 */
function inlineNotes(text, depth = 0) {
  if (text.length > NOTES_LINE_MOST) return [text];
  const nodes = [];
  let at = 0;
  for (const found of text.matchAll(NOTES_INLINE)) {
    if (found.index > at) nodes.push(text.slice(at, found.index));
    if (found[1] !== undefined)
      nodes.push(element('strong', depth < 2 ? inlineNotes(found[1], depth + 1) : [found[1]]));
    else if (found[2] !== undefined) nodes.push(element('code', [found[2]]));
    else nodes.push(NOTES_LINK.test(found[4]) ? notesLink(found[3], found[4]) : found[3]);
    at = found.index + found[0].length;
  }
  if (at < text.length) nodes.push(text.slice(at));
  return nodes;
}

/**
 * A `tag` element holding `children`.
 *
 * @param {string} tag
 * @param {(string|Node)[]} children
 * @returns {HTMLElement}
 */
function element(tag, children) {
  const el = document.createElement(tag);
  el.append(...children);
  return el;
}

/**
 * A link of the notes': https only, opened in a new tab beside this one.
 *
 * @param {string} text
 * @param {string|undefined} url anything but an https address: only the words,
 *   no link
 * @returns {HTMLAnchorElement}
 */
function notesLink(text, url) {
  const a = document.createElement('a');
  a.textContent = text;
  if (!NOTES_LINK.test(String(url ?? ''))) return a;
  a.href = url;
  a.addEventListener('click', (event) => {
    event.preventDefault();
    settings.act('open-link', { url });
  });
  return a;
}

$('changelog-retry').addEventListener('click', () => loadChangelog({ fresh: true }));
// (Checking for updates looks the releases up again as well, if they're
// shown: a new one's notes with the rest.)
$('update-check').addEventListener('click', () => {
  if (changelogLoaded) loadChangelog({ fresh: true });
});
new IntersectionObserver((entries, observer) => {
  if (!entries.some((e) => e.isIntersecting) || changelogLoaded) return;
  observer.disconnect();
  loadChangelog();
}).observe($('changelog'));
