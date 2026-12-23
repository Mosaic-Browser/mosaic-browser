/**
 * @file
 * The checks of tab groups. Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'tab groups: made from a tab’s menu, named and coloured under its label; another added from the menu, a link opened from one of its tabs joins it; its label folds them away and back (the one in front moving out, and back in unfolding it); a tab dropped among them joins, just after them leaves; the whole group moved by its label; kept in the session; ungrouped from its menu',
    `const doc = s.shellView.frame.contentDocument;
     const view = doc.defaultView;
     const menuDoc = () => s.menuView.frame.contentDocument;
     const item = (text) => [...menuDoc().querySelectorAll('.item')].find((b) => b.querySelector('.label')?.textContent === text);
     const press = (label) => [...menuDoc().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const label = (id) => doc.querySelector('.tab-group-label[data-label-of="' + id + '"]');
     const tabEl = (entry) => doc.querySelector('.tab[data-id="' + entry.id + '"]');
     const before = s.groups.length;
     const opened = [];
     // (A tab come to its width, and its place, however long that takes a slow machine to draw.)
     const still = (el) => until(() => !el().getAnimations().length, 10000).catch(() => expect(false, 'still moving: ' + el().className));
     try {
       for (let i = 0; i < 4; i++) opened.push(s.newTopTab());
       const entries = opened.map((tab) => s.groupForTab(tab.id));
       const [a, b, c, d] = entries;
       await wait(400);

       // Made from a's menu: its name and colour asked under its label.
       const ra = tabEl(a).getBoundingClientRect();
       s.openTabMenu({ groupId: a.id }, { x: ra.x + 10, y: ra.y + 10 });
       await until(() => item('Add to new group'), 5000).catch(() => expect(false, 'no “Add to new group” in a tab’s menu'));
       item('Add to new group').click();
       await until(() => !menuDoc().getElementById('panel').hidden && menuDoc().querySelector('.dialog-title')?.textContent === 'New tab group', 5000).catch(() => expect(false, 'its name not asked'));
       const id = a.tabGroup;
       expect(id && s.tabGroups.length === 1, 'not made: ' + JSON.stringify(s.tabGroups));
       const panel = menuDoc().getElementById('panel').getBoundingClientRect();
       const at = label(id).getBoundingClientRect();
       expect(Math.abs(panel.left - at.left) <= 2 && panel.top >= at.bottom, 'not asked under its label: ' + Math.round(panel.left) + ' ' + Math.round(at.left));
       expect(menuDoc().querySelectorAll('.swatch').length === 9 && !menuDoc().querySelector('.swatch.picture') && !menuDoc().querySelector('.dialog-avatar'), 'its colours: ' + menuDoc().querySelectorAll('.swatch').length);
       const input = menuDoc().querySelector('.dialog-field input');
       input.value = 'Research';
       menuDoc().querySelector('.swatch[aria-label="Green"]').click();
       press('Done');
       await until(() => label(id)?.querySelector('.name').textContent === 'Research', 5000).catch(() => expect(false, 'its label not named'));
       expect(s.tabGroups[0].color === 'green' && label(id).style.getPropertyValue('--group') === '#22c55e', 'not green: ' + s.tabGroups[0].color);
       expect(label(id).nextElementSibling === tabEl(a) && tabEl(a).classList.contains('grouped'), 'its label not before its tab');

       // b added from its menu's list of groups.
       const rb = tabEl(b).getBoundingClientRect();
       s.openTabMenu({ groupId: b.id }, { x: rb.x + 10, y: rb.y + 10 });
       await until(() => item('Add to group'), 5000).catch(() => expect(false, 'no “Add to group”'));
       item('Add to group').click();
       await until(() => item('Research'), 5000).catch(() => expect(false, 'the group not listed'));
       expect(item('Research').querySelector('.swatch-dot'), 'listed without its colour');
       item('Research').click();
       await until(() => b.tabGroup === id, 5000).catch(() => expect(false, 'b not added'));

       // A link opened from b: into the group, after b.
       s.openFromPage(s.tabs.get(b.layout.tabs()[0]), '${SIGN_IN}/done?grouped', 'background');
       await until(() => s.tabGroupEntries(id).length === 3, 5000).catch(() => expect(false, 'the link’s tab not in the group'));
       const linked = s.tabGroupEntries(id)[2];
       expect(s.groups.indexOf(linked) === s.groups.indexOf(b) + 1, 'not after b');
       opened.push(s.tabs.get(linked.layout.tabs()[0]));

       // Folded by its label (the one in front, a, moving out to c), and back.
       s.activateGroup(a.id);
       await wait(200);
       label(id).dispatchEvent(new view.MouseEvent('click', { bubbles: true, clientX: 1, clientY: 1 }));
       await until(() => s.tabGroupOf(id).collapsed && label(id).classList.contains('collapsed'), 5000).catch(() => expect(false, 'not folded'));
       expect(s.activeGroupId === c.id, 'the one in front still in it: ' + s.activeGroupId);
       await until(() => tabEl(a).classList.contains('folded'), 5000).catch(() => {});
       await still(() => tabEl(a));
       expect(tabEl(a).classList.contains('folded') && tabEl(a).getBoundingClientRect().width < 1, 'its tabs not folded away: ' + tabEl(a).getBoundingClientRect().width);
       expect(label(id).querySelector('.count').textContent === '3', 'its count: ' + label(id).querySelector('.count').textContent);
       s.activateGroup(b.id);
       await until(() => !s.tabGroupOf(id).collapsed, 5000).catch(() => expect(false, 'not unfolded for its tab in front'));
       await until(() => !tabEl(a).classList.contains('folded'), 5000).catch(() => {});
       await still(() => tabEl(a));
       expect(tabEl(a).getBoundingClientRect().width > 40, 'its tabs not back');

       // Dragged over the strip: among its tabs, the space is in it; just after
       // its last (over its right half), still in it; over the next tab, not.
       const send = (x) => s.shellView.webContents.send('tabs:drag-over', Math.round(x), Math.round(tabEl(d).getBoundingClientRect().y + 8), { pinned: false });
       const slot = () => doc.querySelector('.tab-slot.open');
       const middleOf = (el) => el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2;
       send(tabEl(b).getBoundingClientRect().x + 4);
       await until(() => slot(), 3000).catch(() => expect(false, 'no space opened'));
       expect(slot().classList.contains('grouped'), 'the space among its tabs not in it');
       send(tabEl(linked).getBoundingClientRect().right - 6);
       await wait(300);
       expect(slot()?.classList.contains('grouped'), 'the space just after its last tab not in it');
       send(tabEl(c).getBoundingClientRect().x + 6);
       await wait(300);
       expect(slot() && !slot().classList.contains('grouped'), 'the space after the group in it');
       send(label(id).getBoundingClientRect().x + 4);
       await wait(300);
       expect(slot() && !slot().classList.contains('grouped') && slot().nextElementSibling === label(id), 'the space before its label in it');
       s.shellView.webContents.send('tabs:drag-leave');
       await wait(300);

       // Let go among its tabs: d joins; let go after them: a leaves.
       s.dropDragged(s.shellView, { groupId: d.id, tabId: d.layout.tabs()[0] }, { kind: 'strip', beforeGroupId: b.id, tabGroup: id });
       expect(d.tabGroup === id && s.groups.indexOf(d) === s.groups.indexOf(b) - 1, 'd not dropped into it');
       s.dropDragged(s.shellView, { groupId: a.id, tabId: a.layout.tabs()[0] }, { kind: 'strip', beforeGroupId: c.id, tabGroup: null });
       expect(!a.tabGroup && s.groups.indexOf(a) === s.groups.indexOf(c) - 1, 'a not dropped out of it');
       const members = s.tabGroupEntries(id).map((e) => e.id).join(',');
       expect(members === [d.id, b.id, linked.id].join(','), 'its entries: ' + members);

       // The whole group, by its label: to the strip's start.
       const first = s.stripGroups()[0];
       s.dropDragged(s.shellView, { tabGroupId: id, groupId: d.id }, { kind: 'strip', beforeGroupId: first.id, tabGroup: null });
       expect(s.stripGroups().slice(0, 3).map((e) => e.id).join(',') === members, 'not moved whole: ' + s.stripGroups().map((e) => e.id + ':' + (e.tabGroup ?? '')).join(' '));
       await until(() => label(id) && doc.getElementById('tabs').firstElementChild === label(id), 5000).catch(() => expect(false, 'its label not first'));

       // Kept in the session.
       const snap = s.snapshot();
       expect(snap.tabGroups.length === 1 && snap.tabGroups[0].name === 'Research' && snap.tabGroups[0].color === 'green' && snap.groups.filter((g) => g.tabGroup === id).length === 3, 'not kept: ' + JSON.stringify(snap.tabGroups));

       // Its menu: ungrouped.
       s.openTabGroupMenu(s.shellView, id, label(id).getBoundingClientRect().toJSON());
       await until(() => item('Ungroup'), 5000).catch(() => expect(false, 'no label menu'));
       for (const text of ['Name and colour…', 'New tab in group', 'Collapse group', 'Close group']) expect(item(text), 'no “' + text + '”');
       item('Ungroup').click();
       await until(() => !s.tabGroups.length && !label(id), 5000).catch(() => expect(false, 'not ungrouped'));
       expect(entries.every((e) => !e.tabGroup), 'an entry still in it');
     } finally {
       if (s.menu) s.closeMenu();
       for (const tab of opened) if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }
     await until(() => s.groups.length === before, 5000).catch(() => expect(false, 'its tabs not closed'));`,
  ],
  [
    'tab groups: in a tab’s list of groups to go into, a long name keeps its beginning, an English one with the interface right to left and an Arabic one left to right; a short one’s beside its colour',
    `const doc = s.menuView.frame.contentDocument;
     // (As long as a group's name can be: TAB_GROUP_NAME_MAX.)
     const NAMES = { rtl: 'Quarterly planning and research for the new garden shed that runs on'.slice(0, 60).trim(), ltr: 'تخطيط الربع الأول والبحث عن مشروع الحديقة الجديد في المدينة الكبيرة'.slice(0, 60).trim() };
     const wasDir = doc.documentElement.dir;
     const before = s.groups.length;
     const opened = [];
     try {
       for (const name of [NAMES.rtl, NAMES.ltr, 'Work', 'عمل', null]) {
         const tab = s.newTopTab();
         opened.push(tab);
         if (name) s.newTabGroup(s.groupForTab(tab.id).id, { ask: false }).name = name;
       }
       s.sendState();
       const entry = s.groupForTab(opened.at(-1).id);
       for (const dir of ['rtl', 'ltr']) {
         doc.documentElement.dir = dir;
         s.openTabMenu({ groupId: entry.id }, { x: 400, y: 30 });
         const opener = await until(() => !doc.getElementById('panel').hidden && [...doc.querySelectorAll('.item')].find((b) => b.querySelector('.label')?.textContent === 'Add to group'), 5000).catch(() => null);
         expect(opener, 'no “Add to group”');
         opener.click();
         const label = (name) => [...doc.querySelectorAll('.submenu .label')].find((el) => el.textContent === name);
         expect(label(NAMES[dir]), dir + ': the group not listed: ' + [...doc.querySelectorAll('.submenu .label')].map((el) => el.textContent).join(' | '));
         const at = (el, end) => {
           const range = doc.createRange();
           range.setStart(el.firstChild, 0);
           range.setEnd(el.firstChild, end);
           return range.getBoundingClientRect();
         };
         const long = label(NAMES[dir]);
         const box = long.getBoundingClientRect();
         expect(at(long, long.textContent.length).width > box.width + 1, 'its name isn’t too long for the menu');
         const first = at(long, 5);
         expect(first.left >= box.left - 1 && first.right <= box.right + 1, dir + ': a long name loses its beginning');
         for (const name of ['Work', 'عمل']) {
           const text = at(label(name), name.length);
           const dot = label(name).closest('.item').querySelector('.swatch-dot').getBoundingClientRect();
           const gap = dir === 'rtl' ? dot.left - text.right : text.left - dot.right;
           expect(gap >= 0 && gap < 20, dir + ': “' + name + '” is ' + Math.round(gap) + ' px from its colour');
         }
         s.closeMenu({ refocus: false });
         // (Put away before the next opens, which is up once the panel shows again: till then its items are this one's.)
         await until(() => doc.getElementById('panel').hidden, 5000);
       }
     } finally {
       doc.documentElement.dir = wasDir;
       if (s.menu) s.closeMenu();
       for (const tab of opened) if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }
     await until(() => s.groups.length === before, 5000).catch(() => expect(false, 'its tabs not closed'));`,
  ],
];
