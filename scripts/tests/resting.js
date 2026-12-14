/**
 * @file
 * The checks of resting tabs: hibernating and sleeping, waking, keeping them
 * asleep. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'a background tab hibernates, sleeps and wakes',
    `const front = s.activeGroup();
     s.newTopTab();
     s.navigate('example.org');
     await until(() => s.urlOf(s.focusedTab()) === 'https://example.org/', 20000);
     const tab = s.focusedTab();
     s.activateGroup(front.id);
     await wait(300);
     s.hibernateTab(tab);
     expect(tab.hibernating, 'not hibernating');
     s.sleepTab(tab);
     await until(() => s.asleep(tab));
     s.wakeTab(tab, { load: true });
     await until(() => !s.asleep(tab) && !tab.gtab.hasAttribute('pending'));`,
  ],
  [
    'resting where it shows: the tab in front hibernated from its menu stays so, blurred under a card with Wake up (the keyboard on it), and wakes from it; put to sleep, it sleeps though it was Firefox’s selected tab, its page not loaded while it shows, and wakes where it was; with "Keep resting tabs asleep" on, a resting tab gone to stays so; off, it wakes',
    `const tab = s.newTopTab();
     const panel = () => tab.gtab.linkedPanel && document.getElementById(tab.gtab.linkedPanel);
     const cover = () => panel()?.querySelector(':scope > .pb-rest-cover') ?? null;
     const wake = () => cover()?.querySelector('.pb-rest-wake') ?? null;
     let other = null;
     try {
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       const rest = s.tabMenuModel({ tabId: tab.id })?.rest;
       expect(rest?.hibernate && rest?.sleep, 'the tab in front can’t rest: ' + JSON.stringify(rest));
       // Hibernated where it is.
       await s.restHere(tab, 'hibernate');
       expect(tab.hibernating && tab.held && s.isShown(tab), 'not hibernating where it is');
       await until(() => cover() && panel().classList.contains('pb-resting'), 5000).catch(() => expect(false, 'no cover'));
       expect(cover().dataset.kind === 'hibernating' && wake()?.textContent === 'Wake up' && /Frozen/.test(cover().textContent), 'its card: ' + cover().textContent);
       expect(window.getComputedStyle(panel().querySelector('.browserContainer')).filter.includes('blur'), 'its page isn’t blurred');
       s.focusPage();
       expect(document.activeElement === wake(), 'the keyboard isn’t on Wake up: ' + document.activeElement?.className);
       await wait(500);
       expect(tab.hibernating, 'woke by itself');
       wake().click();
       await until(() => !tab.hibernating && !cover() && !panel().classList.contains('pb-resting'), 5000).catch(() => expect(false, 'didn’t wake'));
       // Put to sleep where it is: Firefox's selected tab, so another stands
       // in a moment; selected again, without its page.
       expect(s.gBrowser.selectedTab === tab.gtab, 'not Firefox’s selected tab');
       await s.restHere(tab, 'sleep');
       await until(() => s.asleep(tab) && cover()?.dataset.kind === 'sleeping', 10000).catch(() => expect(false, 'not asleep under its card'));
       expect(s.gBrowser.selectedTab === tab.gtab && s.focusedTab() === tab, 'not selected again');
       await wait(1500);
       expect(s.asleep(tab) && tab.gtab.hasAttribute('pending'), 'its page loaded while it showed');
       wake().click();
       await until(() => !s.asleep(tab) && s.urlOf(tab).startsWith('${SIGN_IN}') && !cover(), 15000).catch(() => expect(false, 'didn’t wake where it was: ' + s.urlOf(tab)));
       // "Keep resting tabs asleep": a resting tab gone to stays so; off, it wakes.
       s.store.setSetting('keepAsleep', true);
       other = s.newTopTab();
       await wait(300);
       s.hibernateTab(tab);
       expect(tab.hibernating && !tab.held, 'didn’t hibernate out of sight');
       s.showTab(tab);
       await until(() => cover()?.dataset.kind === 'hibernating', 5000).catch(() => expect(false, 'woke as it was gone to, kept asleep'));
       expect(tab.hibernating, 'woke as it was gone to');
       s.showTab(other);
       s.store.setSetting('keepAsleep', false);
       await wait(300);
       s.showTab(tab);
       await until(() => !tab.hibernating && !cover(), 5000).catch(() => expect(false, 'not woken as it was gone to, not kept asleep'));
     } finally {
       s.store.setSetting('keepAsleep', false);
       s.askToClose([tab, other].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
  [
    "audit: a page showing in a pane isn't discarded",
    `const first = s.newTopTab();
     let group = null;
     try {
     s.load(first, '' + '` +
      SIGN_IN +
      `' + '/done?shown-in-pane');
     await until(() => s.urlOf(first).includes('shown-in-pane') && !first.gtab.hasAttribute('busy'), 15000);
     group = s.activeGroup();
     s.split('row');
     await until(() => group.layout.isSplit, 5000);
     expect(s.gBrowser.selectedTab !== first.gtab, 'the page is still Firefox’s selected tab');
     const discarded = s.gBrowser.discardBrowser(first.gtab, true);
     expect(!discarded && !first.gtab.hasAttribute('pending') && first.gtab.linkedPanel, 'a page showing in a pane was discarded');
     } finally {
     if (group) s.askToCloseGroup(group.id);
     else s.askToClose([first]);
     }`,
  ],
];
