/**
 * @file
 * The checks of workspaces. Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'workspaces: a second made (named in our dialog), in front with a new tab page, its switcher at the start of the strip; the strip only the one in front’s, Ctrl+Tab and Ctrl+1 within it; back to the first from the switcher’s menu, its tab in front as left; an entry moved from its menu; a workspace’s last tab closed leaves a new tab page; renamed; a saved session of the window opens in a new window with both; that window closed and opened again keeps them; deleted, asked first, its tabs closed',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const page = (name) => '` +
      SIGN_IN +
      `/article?' + name;
     const ui = () => s.shellView.frame.contentDocument;
     const switcher = () => ui().getElementById('workspace');
     const answer = async (shell, about, label, name) => {
       await until(() => shell.menu?.kind === 'ask' && shell.menu.about === about, 10000);
       const doc = shell.menuView.frame.contentDocument;
       if (name !== undefined) doc.querySelector('.dialog-field input').value = name;
       [...doc.querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     };
     const menuItem = (text) => [...s.menuView.frame.contentDocument.querySelectorAll('.item')].find((b) => b.textContent.includes(text));
     const loadIn = async (tab, name) => {
       s.load(tab, page(name));
       await until(() => s.urlOf(tab) === page(name) && !tab.gtab.hasAttribute('busy'), 15000);
     };
     const windows = [];
     const opened = [];
     let saved = null;
     let step = '';
     try {
       step = 'making one';
       expect(s.workspaces.length === 1 && switcher().hidden, 'not one workspace to start with, its switcher hidden');
       const main = s.workspaceOf();
       const mine = s.newTopTab();
       await loadIn(mine, 'ws-main');
       const making = s.askForNewWorkspace();
       await answer(s, 'new-workspace', 'Make', 'Research');
       const research = await making;
       expect(research && s.activeWorkspace === research.id && s.workspaces.length === 2, 'not made and in front');
       await until(() => !switcher().hidden && switcher().textContent.includes('Research'));
       expect(s.stripGroups().length === 1 && s.isNewTabPage(s.focusedTab()), 'not a new tab page alone in it');
       step = 'its strip';
       const first = s.focusedTab();
       await loadIn(first, 'ws-research-1');
       const second = s.newTopTab();
       await loadIn(second, 'ws-research-2');
       await until(() => ui().querySelectorAll('#tabs .tab').length === 2);
       expect(s.stripGroups().every((g) => g.workspace === research.id), 'another workspace’s entry in the strip');
       s.runCommand('select-tab-1');
       expect(s.focusedTab() === first, 'Ctrl+1 isn’t its first');
       s.runCommand('next-tab');
       s.runCommand('next-tab');
       expect(s.focusedTab() === first, 'Ctrl+Tab went out of it');
       step = 'switching back';
       switcher().click();
       await until(() => s.menu?.kind === 'workspaces');
       menuItem('Main').click();
       await until(() => s.activeWorkspace === main.id && s.focusedTab() === mine, 5000).catch(() => expect(false, 'not back, or not its tab in front: ' + s.urlOf(s.focusedTab())));
       await until(() => switcher().textContent.includes('Main'), 5000).catch(() => expect(false, 'the switcher doesn’t say Main'));
       step = 'moving an entry';
       s.openTabMenu({ groupId: s.groupForTab(mine.id).id }, { x: 200, y: 30 });
       await until(() => s.menu?.kind === 'tab');
       menuItem('Move to workspace').click();
       const target = await until(() => [...s.menuView.frame.contentDocument.querySelectorAll('.submenu .item')].find((b) => b.textContent.includes('Research')));
       target.click();
       await until(() => s.groupForTab(mine.id)?.workspace === research.id, 5000).catch(() => expect(false, 'not moved'));
       expect(s.activeWorkspace === main.id && !s.stripGroups().some((g) => g.layout.tabs().includes(mine.id)), 'not out of this strip, or went with it');
       step = 'a last tab closed';
       const scratch = s.addWorkspace('Scratch');
       s.switchWorkspace(scratch.id);
       const lone = await until(() => s.stripGroups().length === 1 && s.focusedTab());
       s.askToClose([lone]);
       await until(() => s.activeWorkspace === scratch.id && s.stripGroups().length === 1 && s.focusedTab() !== lone && s.isNewTabPage(s.focusedTab()), 5000).catch(() => expect(false, 'no new tab page left in it'));
       const deleting = s.askToDeleteWorkspace(scratch.id);
       await answer(s, 'delete-workspace', 'Delete');
       await deleting;
       expect(s.workspaces.length === 2 && !s.workspaceOf(scratch.id), 'Scratch not deleted');
       step = 'renamed';
       const renaming = s.askToRenameWorkspace(research.id);
       await answer(s, 'rename-workspace', 'Save', 'Reading');
       await renaming;
       expect(s.workspaceOf(research.id)?.name === 'Reading', 'not renamed');
       step = 'a saved session';
       s.switchWorkspace(main.id);
       const kept = s.newTopTab(); // (a page of Main's own: new tab pages aren't saved)
       opened.push(kept);
       await loadIn(kept, 'ws-main-2');
       saved = Sessions.save('pb workspaces', s.describeWindow());
       expect(new Set(saved.entries.map((e) => e.workspace)).size === 2, 'not saved with its workspaces: ' + [...new Set(saved.entries.map((e) => e.workspace))]);
       const before = new Set(Mosaic.shells);
       s.openSession(saved.id);
       const fresh = await until(() => [...Mosaic.shells].find((x) => !before.has(x) && x.workspaces.length === 2 && x.groups.length >= 3), 20000).catch(() => expect(false, 'no window with both'));
       windows.push(fresh);
       expect(fresh.workspaces.map((w) => w.name).sort().join() === 'Main,Reading', 'its workspaces: ' + fresh.workspaces.map((w) => w.name));
       const reading = fresh.workspaces.find((w) => w.name === 'Reading');
       const urls = fresh.stripGroups(reading.id).map((g) => fresh.urlOf(fresh.tabs.get(g.layout.tabs()[0])));
       expect(urls.length === 3 && [page('ws-research-1'), page('ws-research-2'), page('ws-main')].every((u) => urls.includes(u)), 'Reading’s tabs: ' + urls.join(' '));
       step = 'closed and opened again';
       fresh.saveSessionNow();
       fresh.window.close();
       await until(() => !Mosaic.shells.has(fresh), 10000);
       const ready = new Set(Mosaic.shells);
       s.reopenClosedTab();
       const again = await until(() => [...Mosaic.shells].find((x) => !ready.has(x) && x.workspaces.length === 2), 20000).catch(() => expect(false, 'not opened again with both'));
       windows.push(again);
       await until(() => again.stripGroups(again.workspaces.find((w) => w.name === 'Reading')?.id).length === 3, 10000).catch(() => expect(false, 'Reading’s tabs not back: ' + again.workspaces.map((w) => w.name + ' ' + again.stripGroups(w.id).length)));
       step = 'deleted';
       const gone = [first, second, mine];
       const removing = s.askToDeleteWorkspace(research.id);
       await answer(s, 'delete-workspace', 'Delete');
       await removing;
       await until(() => s.workspaces.length === 1 && gone.every((t) => !s.tabs.has(t.id)), 5000).catch(() => expect(false, 'not deleted, or its tabs not closed'));
       await until(() => switcher().hidden);
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       for (const shell of windows) if (Mosaic.shells.has(shell)) shell.window.close();
       if (saved) Sessions.remove(saved.id);
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
       for (const w of s.workspaces.slice(1)) {
         s.askToClose(s.stripGroups(w.id).flatMap((g) => g.layout.tabs().map((id) => s.tabs.get(id))));
         s.workspaces = s.workspaces.filter((x) => x !== w);
       }
       if (s.workspaces[0] && s.activeWorkspace !== s.workspaces[0].id) s.switchWorkspace(s.workspaces[0].id);
       s.sendState();
     }`,
  ],
  [
    'names: on the strip, a workspace’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const doc = s.shellView.frame.contentDocument;
     const front = s.workspaceOf();
     const was = front.name;
     // (Its button’s shown with more than one.)
     const second = s.addWorkspace('x');
     try {
       await bothWays(doc, async () => {
         for (const name of FOUR) {
           front.name = name;
           s.sendState();
           await keepsNames('the workspace’s button', doc, '#workspace .name', [name]);
         }
       });
     } finally {
       front.name = was;
       s.workspaces = s.workspaces.filter((w) => w !== second);
       s.sendState();
     }`,
  ],
];
