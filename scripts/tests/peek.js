/**
 * @file
 * The checks of peeking at a link. Run by scripts/test.js (its header has
 * how), in the order scripts/tests/index.js lists the files; each is [title,
 * body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'peek: Shift+click on a link opens it in a card over its page, not a new window (the page dimmed round it, its tab out of the strip and the session); Esc, or Close tab, puts it away, the page under it as it was; from its bar it becomes a pane beside the page, or a tab of its own, as it is; offered in a link’s menu',
    `const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const LINKS = 'data:text/html,<title>links</title><a href="${SIGN_IN}/done?peeked" style="position:fixed;inset:0;display:block">go</a>';
     const a = s.openTab(LINKS, { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     const windows = () => [...Services.wm.getEnumerator('navigator:browser')].length;
     const had = windows();
     const made = [];
     try {
       s.showTab(a);
       await until(() => s.urlOf(a).startsWith('data:') && !a.gtab.hasAttribute('busy') && s.geometry.panes.some((p) => p.tabId === a.id), 8000);
       await wait(500);
       // Shift+click, as the user's own.
       const rect = s.geometry.panes.find((p) => p.tabId === a.id).rect;
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, rect.x + rect.width / 2, rect.y + rect.height / 2, { button: 0, clickCount: 1, modifiers: Ci.nsIDOMWindowUtils.MODIFIER_SHIFT });
       await until(() => s.peek, 8000).catch(() => expect(false, 'Shift+click opened no peek'));
       let peek = s.peek;
       await until(() => s.urlOf(peek.tab).includes('done?peeked'), 8000).catch(() => expect(false, 'the link not loaded in it: ' + s.urlOf(peek.tab)));
       await wait(400);
       expect(windows() === had, 'a new window opened too');
       expect(s.urlOf(a).startsWith('data:'), 'the page it was clicked in went there');
       expect(peek.host === a.id && peek.tab.gtab.hidden && !s.tabs.has(peek.tab.id) && !s.groups.some((g) => g.layout.tabs().includes(peek.tab.id)), 'its tab in the strip');
       expect(s.isSiteTab(peek.tab.gtab), 'its tab would be kept with the session');
       const { shade, bar } = peek;
       const panel = document.getElementById(peek.tab.gtab.linkedPanel);
       const inside = (r, o) => r.left >= o.x - 1 && r.top >= o.y - 1 && r.right <= o.x + o.width + 1 && r.bottom <= o.y + o.height + 1;
       expect(shade?.isConnected && !shade.hidden && bar?.isConnected && !bar.hidden, 'no shade or bar');
       expect(panel.classList.contains('pb-shown') && inside(panel.getBoundingClientRect(), rect) && inside(bar.getBoundingClientRect(), rect), 'the card not over its page');
       // (Its page square where its bar ends, round at the card's bottom: nothing of the page under shows between them.)
       expect(Math.abs(panel.getBoundingClientRect().top - bar.getBoundingClientRect().bottom) <= 1 && getComputedStyle(panel).clipPath === 'inset(0px round 0px 0px 8px 8px)' && getComputedStyle(panel).getPropertyValue('--pb-radius') === '0px', 'its page’s corners: ' + getComputedStyle(panel).clipPath);
       expect(bar.querySelector('.pb-peek-tab').textContent.trim() === 'Open as a tab' && bar.querySelector('.pb-peek-close').getAttribute('aria-label'), 'its bar has no words: ' + bar.textContent);
       // Esc.
       window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
       await until(() => !s.peek, 3000).catch(() => expect(false, 'Esc left it up'));
       expect(!shade.isConnected && !bar.isConnected && !document.querySelector('.pb-peek-shade, .pb-peek-bar') && !peek.tab.gtab.isConnected && s.tabs.has(a.id) && s.urlOf(a).startsWith('data:'), 'not put away whole');
       // Close tab closes the card, not the page under it.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked') === true, 'not opened from the menu’s way');
       s.runCommand('close-tab');
       expect(!s.peek && s.tabs.has(a.id), 'Close tab closed the page under it, or left the card');
       // A pane beside the page, as it is.
       s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked');
       peek = s.peek;
       await until(() => s.urlOf(peek.tab).includes('done?peeked') && !peek.tab.gtab.hasAttribute('busy'), 8000);
       const gtab = peek.tab.gtab;
       s.promotePeek('split');
       const beside = s.tabOf(gtab);
       made.push(beside);
       const group = s.groupForTab(a.id);
       expect(!s.peek && beside && s.tabs.has(beside.id) && !gtab.hidden && !s.isSiteTab(gtab), 'not made a tab of the window’s');
       expect(group.layout.isSplit && group.layout.tabs().includes(beside.id) && group.layout.paneForTab(beside.id) !== group.layout.paneForTab(a.id), 'not a pane beside the page');
       expect(s.urlOf(beside).includes('done?peeked'), 'loaded again, or lost: ' + s.urlOf(beside));
       // A tab of its own.
       await until(() => s.geometry.panes.some((p) => p.tabId === a.id), 5000);
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked') === true, 'no peek in a split’s pane');
       const second = s.peek.tab.gtab;
       s.promotePeek('tab');
       const own = s.tabOf(second);
       made.push(own);
       expect(own && s.tabs.has(own.id) && s.focusedTab() === own, 'not a tab in front');
       // In a link's menu.
       const params = (o) => Object.assign({ isEditable: false, linkURL: '', srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} }, o);
       expect(pageMenuItems(params({ linkURL: 'https://example.com/x' }), { peek: true }).some((i) => i.id === 'peek-link'), 'not in a link’s menu');
     } finally {
       s.closePeek?.({ refocus: false });
       const tabs = [a, ...made].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'peek: its bar’s Copy link copies the address it’s showing (the link’s while it’s yet to load, the page it’s gone to after), says Copied for a moment; a narrow card’s buttons are icons alone, still named',
    `const { readClipboardText } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const a = s.openTab('data:text/html,<title>links</title>', { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     try {
       s.showTab(a);
       await until(() => s.urlOf(a).startsWith('data:') && !a.gtab.hasAttribute('busy') && s.geometry.panes.some((p) => p.tabId === a.id), 8000);
       const bar = () => s.peek.bar;
       const copy = () => bar().querySelector('.pb-peek-copy');
       // Yet to load: the link's address.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?copied-first') === true, 'no peek');
       const peek = s.peek;
       expect(!s.urlOf(peek.tab).includes('copied-first'), 'loaded at once, so this isn’t the yet-to-load case');
       copy().click();
       expect(readClipboardText() === '${SIGN_IN}/done?copied-first', 'not the link’s address: ' + readClipboardText());
       expect(copy().textContent.trim() === 'Copied' && copy().getAttribute('aria-label') === 'Copied', 'not said to be copied: ' + copy().textContent);
       await until(() => copy().textContent.trim() === 'Copy link', 4000).catch(() => expect(false, '"Copied" stayed: ' + copy().textContent));
       // Gone to another page in the card: that one's.
       expect(s.peekFrom(peek.tab.gtab.linkedBrowser, '${SIGN_IN}/done?copied-then') === true && s.peek === peek, 'a link in the card not loaded in it');
       await until(() => s.urlOf(peek.tab).includes('copied-then') && !peek.tab.gtab.hasAttribute('busy'), 8000);
       copy().click();
       expect(readClipboardText() === s.urlOf(peek.tab), 'not the page it’s showing: ' + readClipboardText());
       // Wide, its words; narrow, its icons alone, still named.
       const words = () => [...bar().querySelectorAll('button span')].map((span) => getComputedStyle(span).display !== 'none');
       expect(bar().getBoundingClientRect().width > 480 && words().slice(0, 3).every(Boolean), 'a wide card’s buttons without words');
       bar().style.width = '300px';
       expect(words().every((shown) => !shown) && [...bar().querySelectorAll('button')].every((b) => b.getAttribute('aria-label')), 'a narrow card’s buttons not icons alone, or not named');
       s.placePeeks();
     } finally {
       s.closePeek?.({ refocus: false });
       if (s.tabs.has(a.id)) s.askToClose([a]);
     }`,
  ],
  [
    'peek: a card stays with its tab: another tab in front, it’s out of sight but kept as it is, and back over its tab, with the keyboard, once that’s in front again; another tab has its own meanwhile; a command for elsewhere (the next tab) leaves it, one for the page under it (the address bar) puts it away; in a split each pane has its own up, Esc for the focused pane’s; and it goes with its tab',
    `const page = (title) => 'data:text/html,<title>' + title + '</title>';
     const own = { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) };
     const a = s.openTab(page('one'), own);
     const b = s.openTab(page('two'), own);
     const made = [];
     const shows = (tab) => until(() => s.geometry.panes.some((p) => p.tabId === tab.id), 8000);
     const loaded = (peek, what) => until(() => s.urlOf(peek.tab).includes(what) && !peek.tab.gtab.hasAttribute('busy'), 8000).catch(() => expect(false, 'not loaded: ' + s.urlOf(peek.tab)));
     const cardUp = (peek) => peek.up && peek.shade.isConnected && !peek.shade.hidden && !peek.bar.hidden && document.getElementById(peek.tab.gtab.linkedPanel).classList.contains('pb-shown');
     const cardOut = (peek) => !peek.up && peek.shade.hidden && peek.bar.hidden && !document.getElementById(peek.tab.gtab.linkedPanel).classList.contains('pb-shown');
     try {
       await until(() => [a, b].every((tab) => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy')), 8000);
       s.showTab(a);
       await shows(a);
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?kept') === true, 'no peek');
       const peek = s.peek;
       const gtab = peek.tab.gtab;
       await loaded(peek, 'done?kept');
       // Another tab in front: out of sight, not closed.
       s.showTab(b);
       await shows(b);
       expect(!s.peek && s.peeks.get(a.id) === peek && gtab.isConnected && !gtab.closing, 'closed as its tab left the front');
       expect(cardOut(peek), 'still showing, over another tab');
       expect(!s.shownBrowsers().includes(gtab.linkedBrowser), 'its page still kept active, out of sight');
       // That tab has its own meanwhile.
       expect(s.peekFrom(b.gtab.linkedBrowser, '${SIGN_IN}/done?other') === true && s.peek && s.peek !== peek && s.peeks.size === 2, 'no card of its own for another tab');
       const other = s.peek;
       await loaded(other, 'done?other');
       expect(cardUp(other) && cardOut(peek) && gtab.isConnected, 'the second took the first’s place');
       // Back: its card over it again as it was, and the keyboard in it.
       s.showTab(a);
       await shows(a);
       expect(s.peek === peek && cardUp(peek) && cardOut(other), 'not back over its tab');
       expect(s.urlOf(peek.tab).includes('done?kept') && peek.tab.gtab === gtab, 'not the page it was');
       s.focusPage();
       expect(document.activeElement === gtab.linkedBrowser, 'the keyboard not in the card: ' + document.activeElement?.localName + '#' + document.activeElement?.id);
       // The next tab, by its command: the card's left with its tab.
       s.runCommand('next-tab');
       await until(() => !s.geometry.panes.some((p) => p.tabId === a.id), 8000).catch(() => expect(false, 'the next tab not shown'));
       expect(s.peeks.get(a.id) === peek && gtab.isConnected && cardOut(peek), 'put away by going to the next tab');
       s.showTab(a);
       await shows(a);
       expect(cardUp(peek), 'not back a second time');
       // The address bar, the page's under it: put away first.
       s.runCommand('focus-address');
       expect(!s.peeks.has(a.id) && !gtab.isConnected && !peek.shade.isConnected, 'left up under the address bar');
       s.focusPage();
       // In a split, a card to each pane; Esc is the focused pane's.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?beside') === true, 'no peek to make a pane of');
       await loaded(s.peek, 'done?beside');
       const besideTab = s.peek.tab.gtab;
       s.promotePeek('split');
       const beside = s.tabOf(besideTab);
       made.push(beside);
       const group = s.groupForTab(a.id);
       await until(() => group.layout.isSplit && [a, beside].every((tab) => s.geometry.panes.some((p) => p.tabId === tab.id)), 8000);
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?left') === true && s.focusedTab() === a, 'no card over a split’s pane, or its pane not the focused one');
       const left = s.peek;
       expect(s.peekFrom(beside.gtab.linkedBrowser, '${SIGN_IN}/done?right') === true && s.focusedTab() === beside, 'no card over the other pane, or its pane not the focused one');
       const right = s.peek;
       expect(left !== right && cardUp(left) && cardUp(right) && s.peekBrowsers().length === 2, 'not a card to each pane');
       const inside = (r, o) => r.left >= o.x - 1 && r.top >= o.y - 1 && r.right <= o.x + o.width + 1 && r.bottom <= o.y + o.height + 1;
       const paneOf = (tab) => s.geometry.panes.find((p) => p.tabId === tab.id).rect;
       expect(inside(left.bar.getBoundingClientRect(), paneOf(a)) && inside(right.bar.getBoundingClientRect(), paneOf(beside)), 'a card not over its own pane');
       window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
       await until(() => !s.peeks.has(beside.id), 3000).catch(() => expect(false, 'Esc left the focused pane’s card up'));
       expect(s.peeks.get(a.id) === left && cardUp(left), 'Esc put the other pane’s card away too');
       // With its tab.
       const leftTab = left.tab.gtab;
       const otherTab = other.tab.gtab;
       s.askToClose([b]);
       await until(() => !s.peeks.has(b.id) && !otherTab.isConnected, 8000).catch(() => expect(false, 'a closed tab’s card left: ' + s.peeks.size));
       expect(!other.shade.isConnected && s.peeks.get(a.id) === left && leftTab.isConnected, 'not put away whole, or another tab’s went too');
     } finally {
       for (const peek of [...(s.peeks?.values() ?? [])]) s.closePeek({ peek, refocus: false });
       const tabs = [a, b, ...made].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'peek: in a split, set so in Settings, a card is over the whole split, not its pane: one at a time, the last opened (another of the split’s kept, and up once that’s put away); a pinned pane bar under its shade, the rest out of its way and the pointer bringing none out; the keyboard and Esc are its, whichever pane has the focus; a pane’s address bar typed in puts it away; put away, the bars are back; the setting changed, cards that are up go where it says; not in a split, a card’s over its page as ever',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const settings = Mosaic.settings;
     const page = (title) => 'data:text/html,<title>' + title + '</title>';
     const a = s.openTab(page('one'), { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     const made = [];
     const shows = (tab) => until(() => s.geometry.panes.some((p) => p.tabId === tab.id), 8000);
     const loaded = (peek, what) => until(() => s.urlOf(peek.tab).includes(what) && !peek.tab.gtab.hasAttribute('busy'), 8000).catch(() => expect(false, 'not loaded: ' + s.urlOf(peek.tab)));
     const cardUp = (peek) => peek.up && peek.shade.isConnected && !peek.shade.hidden && !peek.bar.hidden && document.getElementById(peek.tab.gtab.linkedPanel).classList.contains('pb-shown');
     const cardOut = (peek) => !peek.up && peek.shade.hidden && peek.bar.hidden && !document.getElementById(peek.tab.gtab.linkedPanel).classList.contains('pb-shown');
     const esc = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
     const near = (r, o) => Math.abs(r.left - o.x) <= 1 && Math.abs(r.top - o.y) <= 1 && Math.abs(r.width - o.width) <= 1 && Math.abs(r.height - o.height) <= 1;
     const inside = (r, o) => r.left >= o.x - 1 && r.top >= o.y - 1 && r.right <= o.x + o.width + 1 && r.bottom <= o.y + o.height + 1;
     const paneOf = (tab) => s.geometry.panes.find((p) => p.tabId === tab.id);
     const layer = (bar) => getComputedStyle(bar.view.frame).zIndex;
     try {
       await until(() => s.urlOf(a).startsWith('data:') && !a.gtab.hasAttribute('busy'), 8000);
       s.showTab(a);
       await shows(a);
       expect(settings.peekInSplit() === 'pane' && (await settings.state()).tabs.peekInSplit === 'pane', 'not over its pane to start with: ' + settings.peekInSplit());
       settings.set(s, 'peekInSplit', 'everywhere');
       expect(settings.peekInSplit() === 'pane', 'a choice that isn’t one taken: ' + settings.peekInSplit());
       settings.set(s, 'peekInSplit', 'split');
       expect(settings.peekInSplit() === 'split' && (await settings.state()).tabs.peekInSplit === 'split', 'not set: ' + settings.peekInSplit());
       // Not in a split: over its page, as ever.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?alone') === true, 'no peek');
       expect(!s.peek.whole && !s.peekOverSplit() && inside(s.peek.bar.getBoundingClientRect(), paneOf(a).rect), 'a card not over its page, out of a split');
       // A split of two, the second pane's bar pinned.
       await loaded(s.peek, 'done?alone');
       const besideTab = s.peek.tab.gtab;
       s.promotePeek('split');
       const b = s.tabOf(besideTab);
       made.push(b);
       const group = s.groupForTab(a.id);
       await until(() => group.layout.isSplit && [a, b].every((tab) => s.geometry.panes.some((p) => p.tabId === tab.id)) && [a, b].every((tab) => s.bars.has(paneOf(tab).id)), 8000);
       const [barA, barB] = [a, b].map((tab) => s.bars.get(paneOf(tab).id));
       s.toggleSticky(paneOf(b).id);
       await until(() => barB.sticky && barB.shown && !barB.animation, 5000);
       s.revealBar(paneOf(a).id);
       expect(barA.shown && !barA.sticky && s.hoverTimer && layer(barB) === '3', 'the split’s bars not as they should be before');
       // A card from the first pane: over the whole split.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?whole') === true, 'no peek in the split');
       const whole = s.peek;
       const split = s.splitBounds();
       const first = paneOf(a).rect;
       expect(whole.whole && s.peekOverSplit() === whole && whole.host === a.id && cardUp(whole) && s.peeks.size === 1, 'not a card over the whole split');
       expect(near(whole.shade.getBoundingClientRect(), split) && split.width > first.width + paneOf(b).rect.width, 'its shade not over the whole split: ' + JSON.stringify(split));
       const card = whole.bar.getBoundingClientRect();
       expect(inside(card, split) && card.width > first.width && card.left < first.x + first.width && card.right > paneOf(b).rect.x, 'the card not across the panes: ' + card.left + ' to ' + card.right);
       expect(inside(document.getElementById(whole.tab.gtab.linkedPanel).getBoundingClientRect(), split), 'its page not within the split');
       // The panes' bars: the pinned one under its shade, the other gone, none for the pointer.
       expect(s.barsUnder && !barA.shown && !s.hoverTimer, 'a bar not pinned left out, or the pointer still watched');
       expect(barB.shown && barB.view.frame.hasAttribute('data-under-peek') && layer(barB) === '0' && !barA.view.frame.hasAttribute('data-under-peek'), 'the pinned bar not under the shade: ' + layer(barB));
       s.flashBar(paneOf(a).id, 2000);
       expect(!barA.shown, 'a bar brought out over the card');
       // Laid out again (the window resized, say), they stay so.
       s.applyLayout();
       expect(cardUp(whole) && whole.whole && s.barsUnder && !s.hoverTimer && layer(barB) === '0', 'not kept through a layout');
       // The keyboard and Esc are the card's, whichever pane has the focus.
       await loaded(whole, 'done?whole');
       expect(document.activeElement === whole.tab.gtab.linkedBrowser, 'the keyboard not in the card as it opened: ' + document.activeElement?.localName + '#' + document.activeElement?.id);
       s.focusPane(paneOf(b).id);
       expect(document.activeElement === whole.tab.gtab.linkedBrowser, 'the keyboard not in the card, the other pane focused: ' + document.activeElement?.localName + '#' + document.activeElement?.id);
       await wait(400);
       expect(s.focusedTab() === b && s.peek === whole && s.peekOver(b.id) === whole && s.peekOver(a.id) === whole, 'not the card in front from the other pane, or the focus went back');
       expect(document.activeElement === whole.tab.gtab.linkedBrowser, 'the keyboard left the card: ' + document.activeElement?.localName + '#' + document.activeElement?.id);
       esc();
       await until(() => !s.peeks.has(a.id), 3000).catch(() => expect(false, 'Esc from the other pane left it up'));
       expect(!s.barsUnder && s.hoverTimer && !barB.view.frame.hasAttribute('data-under-peek') && layer(barB) === '3' && barB.shown, 'the bars not back once it was put away');
       // A pane's address bar typed in: put away, as by its own command.
       expect(s.peekFrom(b.gtab.linkedBrowser, '${SIGN_IN}/done?typed') === true && s.peek?.whole && s.peek.host === b.id, 'no card over the split from the other pane');
       const typedUnder = s.peek.tab.gtab;
       s.focusBarAddressOf(paneOf(a).id);
       expect(!s.peeks.size && !typedUnder.isConnected && !s.barsUnder && barA.shown, 'left up over an address bar typed in');
       s.dismissBars();
       s.focusPage();
       // The setting changed with cards up: a card to each pane, then one over the split, the other kept.
       settings.set(s, 'peekInSplit', 'pane');
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?left') === true, 'no card over the first pane');
       const left = s.peek;
       expect(s.peekFrom(b.gtab.linkedBrowser, '${SIGN_IN}/done?right') === true, 'no card over the second pane');
       const right = s.peek;
       expect(left !== right && cardUp(left) && cardUp(right) && !left.whole && !right.whole && !s.barsUnder, 'not a card to each pane');
       expect(inside(left.bar.getBoundingClientRect(), paneOf(a).rect) && inside(right.bar.getBoundingClientRect(), paneOf(b).rect), 'a card not over its own pane');
       settings.set(s, 'peekInSplit', 'split');
       expect(s.peekOverSplit() === right && cardUp(right) && right.whole && cardOut(left) && s.peeks.get(a.id) === left && left.tab.gtab.isConnected, 'not the last opened over the split, the other kept');
       expect(near(right.shade.getBoundingClientRect(), s.splitBounds()) && s.peekBrowsers().length === 1 && s.barsUnder, 'the one that’s up not over the whole split');
       esc();
       await until(() => !s.peeks.has(b.id), 3000).catch(() => expect(false, 'Esc left the split’s card up'));
       expect(s.peekOverSplit() === left && cardUp(left) && left.whole && s.barsUnder && near(left.shade.getBoundingClientRect(), s.splitBounds()), 'the one that waited not up in its place');
       settings.set(s, 'peekInSplit', 'pane');
       expect(cardUp(left) && !left.whole && !s.peekOverSplit() && !s.barsUnder && s.hoverTimer && inside(left.bar.getBoundingClientRect(), paneOf(a).rect) && layer(barB) === '3', 'not back over its pane, the setting changed');
     } finally {
       s.store.setSetting('peekInSplit', 'pane');
       for (const peek of [...(s.peeks?.values() ?? [])]) s.closePeek({ peek, refocus: false });
       const tabs = [a, ...made].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'peek: what a card’s playing is paused as its tab leaves the front, the card kept; back over its tab it’s still paused, not started by itself',
    `const AUTOPLAY = 'media.autoplay.default';
     const hadAutoplay = Services.prefs.prefHasUserValue(AUTOPLAY) ? Services.prefs.getIntPref(AUTOPLAY) : null;
     Services.prefs.setIntPref(AUTOPLAY, 0);
     const own = { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) };
     const a = s.openTab('data:text/html,<title>one</title>', own);
     const b = s.openTab('data:text/html,<title>two</title>', own);
     const shows = (tab) => until(() => s.geometry.panes.some((p) => p.tabId === tab.id), 8000);
     try {
       await until(() => [a, b].every((tab) => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy')), 8000);
       s.showTab(a);
       await shows(a);
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/media-session') === true, 'no peek');
       const peek = s.peek;
       const playing = () => Boolean(peek.tab.gtab.linkedBrowser.browsingContext?.mediaController?.isPlaying);
       await until(playing, 20000).catch(() => expect(false, 'nothing playing in the card'));
       s.showTab(b);
       await shows(b);
       await until(() => !playing(), 5000).catch(() => expect(false, 'still playing, out of sight'));
       expect(s.peeks.get(a.id) === peek && !peek.up && peek.tab.gtab.isConnected, 'the card not kept');
       s.showTab(a);
       await shows(a);
       await wait(600);
       expect(peek.up && !playing(), 'not back, or playing again by itself');
     } finally {
       if (hadAutoplay === null) Services.prefs.clearUserPref(AUTOPLAY);
       else Services.prefs.setIntPref(AUTOPLAY, hadAutoplay);
       for (const peek of [...(s.peeks?.values() ?? [])]) s.closePeek({ peek, refocus: false });
       const tabs = [a, b].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
];
