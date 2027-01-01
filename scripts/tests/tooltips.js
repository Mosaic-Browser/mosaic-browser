/**
 * @file
 * The checks of tooltips: Firefox's own (a `title`, a `tooltiptext`), a hint
 * of ours in the place of each. Run by scripts/test.js (its header has how),
 * in the order scripts/tests/index.js lists the files; each is [title, body]
 * or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

/**
 * What each check starts with: the pointer moved and left to rest, the hint
 * that's up, and which of Firefox's own tooltips opened meanwhile.
 */
const HELPERS = `
     const DELAY = 'ui.tooltip.delay_ms';
     Services.prefs.setIntPref(DELAY, 100);
     const hintDoc = s.tooltipView.frame.contentDocument;
     const move = (x, y) => window.synthesizeMouseEvent('mousemove', x, y, {});
     // (Two moves: Firefox takes the first onto something as coming in, and waits for it to stop.)
     const rest = async (x, y) => { move(x - 3, y - 2); await wait(60); move(x, y); };
     const away = () => move(window.innerWidth / 2, 2);
     const up = (what) => until(() => s.tip && s.tooltipView.visible && !hintDoc.getElementById('tip').classList.contains('hidden'), 5000).then(() => s.tip, () => expect(false, 'no hint: ' + what));
     const gone = (what) => until(() => !s.tip && !s.tooltipView.visible, 5000).catch(() => expect(false, 'the hint stays: ' + what));
     const said = () => hintDoc.querySelector('#tip .text').textContent;
     const theirs = [];
     const onShown = (event) => event.originalTarget.localName === 'tooltip' && theirs.push(event.originalTarget.id || 'the window’s own');
     window.addEventListener('popupshown', onShown, true);
     const done = () => {
       window.removeEventListener('popupshown', onShown, true);
       Services.prefs.clearUserPref(DELAY);
       away();
       s.hideTip();
     };
     const open = async (tab, url) => {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       return tab.gtab.linkedBrowser.getBoundingClientRect();
     };`;

module.exports = [
  [
    'tooltips: a website’s own is a hint of ours, by the pointer, Firefox’s staying closed; it goes as the pointer leaves, as something’s pressed, and as another tab’s in front; at the window’s bottom it’s over the pointer, and stays there',
    HELPERS +
      `
     const tab = s.newTopTab();
     let other = null;
     try {
       const r = await open(tab, '` +
      SIGN_IN +
      `/titled');
       await rest(r.x + 200, r.y + 100);
       const tip = await up('over a page');
       expect(tip.site && said() === 'The site’s own words', 'it says: ' + said());
       const at = s.tooltipView.frame.getBoundingClientRect();
       expect(at.top > r.y + 100 && at.top < r.y + 140 && at.left < r.x + 200 && at.right > r.x + 200, 'it isn’t under the pointer: ' + JSON.stringify(at));
       away();
       await gone('the pointer’s left');
       await rest(r.x + 200, r.y + 100);
       await up('back over the page');
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 200, r.y + 100, { button: 0, clickCount: 1 });
       await gone('the page was pressed');
       away();
       await rest(r.x + 260, r.y + 140);
       await up('over it once more');
       other = s.newTopTab();
       await gone('another tab’s in front');
       s.askToClose([other]);
       await until(() => s.focusedTab() === tab && shown(tab), 5000);
       // (Over the pointer, its view reaches down under it: it took the pointer off the page, and went as it came.)
       away();
       await rest(r.x + 200, r.bottom - 12);
       await up('at the bottom');
       const low = s.tooltipView.frame.getBoundingClientRect();
       expect(low.bottom <= window.innerHeight && low.top < r.bottom - 12, 'it isn’t over the pointer: ' + JSON.stringify(low));
       await wait(500);
       expect(s.tip?.site && s.tooltipView.visible, 'at the bottom, it went by itself');
       expect(document.elementFromPoint(low.x + low.width / 2, low.y + low.height / 2) !== s.tooltipView.frame, 'it takes the pointer');
       expect(!theirs.length, 'Firefox’s opened too: ' + theirs);
     } finally {
       done();
       s.askToClose([tab, other].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
  [
    'tooltips: a website’s long one is cut at 1000 characters, wraps in a view that has room for all of it, and one of hundreds of lines ends inside the window; one from right to left runs so',
    HELPERS +
      `
     const tab = s.newTopTab();
     const fits = (what) => {
       const box = hintDoc.getElementById('tip');
       const view = s.tooltipView.frame.getBoundingClientRect();
       expect(Math.abs(view.width - box.offsetWidth - 16) <= 1 && Math.abs(view.height - box.offsetHeight - 16) <= 1, what + ', its view isn’t its size: ' + view.width + 'x' + view.height + ' for ' + box.offsetWidth + 'x' + box.offsetHeight);
       expect(view.left >= 0 && view.right <= window.innerWidth && view.top >= 0 && view.bottom <= window.innerHeight, what + ', it’s out of the window: ' + JSON.stringify(view));
       return view;
     };
     try {
       let r = await open(tab, '` +
      SIGN_IN +
      `/titled?long');
       await rest(r.x + 300, r.y + 60);
       await up('a long one');
       expect(said().length === 1000 && said().endsWith('…'), 'it isn’t cut: ' + said().length);
       expect(fits('long').width > 400, 'it isn’t wider for being long');
       away();
       await gone('the pointer’s left the long one');
       r = await open(tab, '` +
      SIGN_IN +
      `/titled?lines');
       await rest(r.x + 300, r.y + 60);
       await up('one of many lines');
       fits('of many lines');
       away();
       await gone('the pointer’s left the one of many lines');
       r = await open(tab, '` +
      SIGN_IN +
      `/titled?rtl');
       await rest(r.x + 300, r.y + 60);
       await up('one from right to left');
       expect(hintDoc.querySelector('#tip .text').dir === 'rtl', 'it runs: ' + hintDoc.querySelector('#tip .text').dir);
     } finally {
       done();
       s.askToClose([tab]);
     }`,
  ],
  [
    'tooltips: in our own pages and questions, and in Firefox’s print dialog, they’re hints of ours, under what they’re about; one in a question goes with it, and none comes up over a page while a menu’s open',
    HELPERS +
      `
     const tab = s.newTopTab();
     const printing = () => [...document.querySelectorAll('browser.printSettingsBrowser')].find((b) => b.contentDocument?.body && !b.contentDocument.body.hasAttribute('loading'));
     // (Where something in a frame in the window is, in the window.)
     const middle = (frame, el) => {
       const f = frame.getBoundingClientRect();
       const r = el.getBoundingClientRect();
       return [f.x + r.x + r.width / 2, f.y + r.y + r.height / 2];
     };
     const under = (y, what) => {
       const top = s.tooltipView.frame.getBoundingClientRect().top;
       expect(top > y && top < y + 40, what + ', it isn’t under it: ' + top + ' for ' + y);
     };
     try {
       const r = await open(tab, '` +
      SIGN_IN +
      `/titled');
       // A question's: a new tab group's colours.
       const menuDoc = s.menuView.frame.contentDocument;
       s.openTabMenu({ groupId: s.groupForTab(tab.id).id }, { x: 60, y: 30 });
       (await until(() => [...menuDoc.querySelectorAll('.item')].find((b) => b.querySelector('.label')?.textContent === 'Add to new group'), 5000)).click();
       const green = await until(() => menuDoc.querySelector('.swatch[aria-label="Green"]'), 5000);
       await until(() => !menuDoc.getElementById('panel').getAnimations().length, 5000);
       let at = middle(s.menuView.frame, green);
       await rest(...at);
       expect((await up('over a colour')).sender === s.menuView && said() === 'Green', 'in a question: ' + said());
       under(at[1], 'in a question');
       s.closeMenu();
       await gone('its question’s closed');
       // A page's, with a menu open over it: none.
       s.openTabMenu({ groupId: s.groupForTab(tab.id).id }, { x: 60, y: 30 });
       await until(() => s.menu?.kind === 'tab', 3000);
       const p = tab.gtab.linkedBrowser.getBoundingClientRect();
       s.takeSiteTooltip((window.mozInnerScreenX + p.right - 40) * devicePixelRatio, (window.mozInnerScreenY + p.bottom - 90) * devicePixelRatio, 'Not now', 'ltr', tab.gtab.linkedBrowser);
       expect(!s.tip, 'a page’s came up over a menu');
       s.closeMenu();
       // Firefox's print dialog.
       s.runCommand('print');
       const frame = await until(printing, 30000).catch(() => expect(false, 'no print dialog'));
       const button = frame.contentDocument.getElementById('cancel-button');
       button.title = 'Not on paper';
       await until(() => button.getBoundingClientRect().width && !frame.closest('.dialogBox').getAnimations().length, 5000);
       at = middle(frame, button);
       await rest(...at);
       await up('in the print dialog');
       expect(said() === 'Not on paper', 'in the print dialog: ' + said());
       button.click();
       await until(() => !printing(), 10000);
       await gone('its dialog’s closed');
       // A page of ours.
       s.openSettingsPage('appearance');
       const page = await until(() => (s.urlOf(s.focusedTab()) ?? '').includes('settings') && s.focusedTab(), 10000);
       try {
         const browser = page.gtab.linkedBrowser;
         const swatch = await until(() => browser.contentDocument?.querySelector('.swatch[data-value="purple"]'), 10000);
         await until(() => swatch.getBoundingClientRect().width && shown(page), 5000);
         at = middle(browser, swatch);
         await rest(...at);
         await up('in Settings');
         expect(said() === swatch.title, 'in Settings: ' + said());
         under(at[1], 'in Settings');
         away();
         await gone('the pointer’s left it, in Settings');
       } finally {
         s.askToClose([page]);
       }
       expect(!theirs.length, 'Firefox’s opened too: ' + theirs);
     } finally {
       if (s.menu) s.closeMenu();
       printing()?.contentDocument.getElementById('cancel-button').click();
       done();
       s.askToClose([tab]);
     }`,
  ],
  [
    'tooltips: over a panel, above everything in the window, it’s Firefox’s still, in the look of ours',
    `const panel = document.createXULElement('panel');
     const inside = document.createXULElement('vbox');
     inside.setAttribute('tooltiptext', 'In a panel');
     panel.append(inside);
     const tooltip = document.createXULElement('tooltip');
     tooltip.setAttribute('label', 'In a panel');
     document.getElementById('mainPopupSet').append(panel, tooltip);
     try {
       expect(s.takeTooltip(inside) === false && !s.tip, 'ours is shown, under the panel');
       expect(s.takeSiteTooltip(10, 10, 'In a panel', 'ltr', inside) === false && !s.tip, 'an extension’s pop-up’s: ours is shown, under it');
       tooltip.openPopupAtScreen(window.mozInnerScreenX + 200, window.mozInnerScreenY + 200);
       await until(() => tooltip.state === 'open', 5000).catch(() => expect(false, 'it doesn’t open'));
       const look = getComputedStyle(tooltip);
       const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
       expect(look.borderTopLeftRadius === '7px' && look.backgroundColor === (dark ? 'rgb(47, 47, 52)' : 'rgb(255, 255, 255)'), 'it isn’t in our look: ' + look.borderTopLeftRadius + ', ' + look.backgroundColor);
     } finally {
       tooltip.hidePopup();
       tooltip.remove();
       panel.remove();
     }`,
  ],
];
