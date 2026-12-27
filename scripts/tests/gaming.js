/**
 * @file
 * The checks of gaming mode (Gaming.sys.mjs): turned on by hand, the browser
 * makes way and is as it was once it's off; which tabs it may put to rest;
 * its settings kept to their choices and its two lists of programs; its
 * button in the strip, its panel in the sidebar and its section in Settings.
 * Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is
 * [title, body] or [title, body, { content }]. The headless browser is never
 * the window in front, so it makes way as soon as it's on (and never turns
 * on by itself, whatever fills the screen it runs beside).
 */
const { SIGN_IN } = require('./support/common');
const OTHER_SITE = SIGN_IN.replace('127.0.0.1', 'localhost'); // (the same server, as another site: its pages in another process)
const WINDOWS_ALONE = { notOnLinux: 'it asks Windows itself what was done to the processes (kernel32.dll)' };

// Gaming mode, and its settings as they were when a check began (put back
// after it); and a check's end: off, its settings back, any menu closed.
const GAMING = `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const g = Mosaic.gaming;
     const settingsWas = g.settings();
     const LINUX = Services.appinfo.OS === 'Linux';
     // (On Linux a program's name is kept with no .exe.)
     const named = (name) => (LINUX ? name.replace(/\\.exe$/, '') : name);
     const putBack = () => {
       g.turnOff();
       for (const [key, value] of Object.entries(settingsWas)) g.set(key, value);
       if (s.menu) s.closeMenu({ refocus: false });
     };`;

// Windows asked directly, as the checks need it (js-ctypes): a process's
// priority, its efficiency mode, and its priority set as Firefox might.
const WINDOWS = `const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
     const k32 = ctypes.open('kernel32.dll');
     const OpenProcess = k32.declare('OpenProcess', ctypes.winapi_abi, ctypes.voidptr_t, ctypes.uint32_t, ctypes.int, ctypes.uint32_t);
     const CloseHandle = k32.declare('CloseHandle', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t);
     const GetCurrentProcess = k32.declare('GetCurrentProcess', ctypes.winapi_abi, ctypes.voidptr_t);
     const GetPriorityClass = k32.declare('GetPriorityClass', ctypes.winapi_abi, ctypes.uint32_t, ctypes.voidptr_t);
     const SetPriorityClass = k32.declare('SetPriorityClass', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t, ctypes.uint32_t);
     const Throttling = new ctypes.StructType('PROCESS_POWER_THROTTLING_STATE', [{ Version: ctypes.uint32_t }, { ControlMask: ctypes.uint32_t }, { StateMask: ctypes.uint32_t }]);
     const GetProcessInformation = k32.declare('GetProcessInformation', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t, ctypes.int, ctypes.voidptr_t, ctypes.uint32_t);
     const IDLE = 0x40, BELOW_NORMAL = 0x4000, ABOVE_NORMAL = 0x8000;
     const priority = () => GetPriorityClass(GetCurrentProcess());
     const priorityOf = (pid) => {
       const handle = OpenProcess(0x1000, 0, pid);
       if (handle.isNull()) return 0;
       const is = GetPriorityClass(handle);
       CloseHandle(handle);
       return is;
     };
     const efficient = () => {
       const now = Throttling();
       now.Version = 1;
       return Boolean(GetProcessInformation(GetCurrentProcess(), 4, now.address(), Throttling.size)) && Boolean(now.ControlMask & 1 && now.StateMask & 1);
     };`;

module.exports = [
  [
    'gaming mode turned on by hand makes way: the browser at a lower priority and in efficiency mode, its pages drawn at most 60 times a second (not kept in the profile), its processes capped and measured; turned off, all as it was, nothing measured',
    `${GAMING}
     ${WINDOWS}
     const RATE = 'layout.frame_rate';
     const rateWas = Services.prefs.getIntPref(RATE);
     const priorityWas = priority();
     const efficientWas = efficient();
     let stop = null;
     try {
       expect(!g.state().on, 'on before it was turned on: ' + JSON.stringify(g.state()));
       g.set('cpuLimit', 10);
       g.turnOn();
       await until(() => g.state().on && g.state().why === 'hand' && g.state().active, 8000).catch(() => expect(false, 'not making way: ' + JSON.stringify(g.state())));
       await until(() => priority() === BELOW_NORMAL, 8000).catch(() => expect(false, 'the browser’s priority: 0x' + priority().toString(16)));
       expect(!efficientWas && efficient(), 'not in efficiency mode (or in it before: ' + efficientWas + ')');
       expect(Services.prefs.getIntPref(RATE) === 60, 'pages drawn at ' + Services.prefs.getIntPref(RATE) + ' a second');
       expect(!Services.prefs.prefHasUserValue(RATE), 'the frame rate kept in the profile');
       stop = g.watch(() => {});
       await until(() => g.state().readings?.capped > 0 && g.state().readings.ram > 0 && g.state().readings.cpu !== null, 10000).catch(() => expect(false, 'its readings: ' + JSON.stringify(g.state().readings)));
       stop();
       stop = null;
       g.turnOff();
       await until(() => !g.state().on && priority() === priorityWas && efficient() === efficientWas && Services.prefs.getIntPref(RATE) === rateWas, 8000).catch(() => expect(false, 'not as it was: ' + JSON.stringify(g.state()) + ', 0x' + priority().toString(16) + ', ' + Services.prefs.getIntPref(RATE)));
       expect(g.state().readings === null, 'still measured');
     } finally {
       stop?.();
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode turned off puts back only what it set: a priority Firefox has set meanwhile (a tab shown as the game’s left) stays as Firefox has it',
    `${GAMING}
     ${WINDOWS}
     const priorityWas = priority();
     try {
       g.turnOn();
       await until(() => g.state().active && priority() === BELOW_NORMAL, 8000).catch(() => expect(false, 'not making way: 0x' + priority().toString(16)));
       // (As Firefox does to a page's process the moment its tab shows, before gaming mode has looked again.)
       SetPriorityClass(GetCurrentProcess(), ABOVE_NORMAL);
       g.turnOff();
       await wait(1500);
       expect(priority() === ABOVE_NORMAL, 'what was set meanwhile undone: 0x' + priority().toString(16));
     } finally {
       SetPriorityClass(GetCurrentProcess(), priorityWas);
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode holds a page that’s heard back less than the others: a tab playing sound a step under the game, a silent one out of sight at the lowest; with it heard, Whole browser while it’s silent leaves the browser itself a step under the game too, and Whole browser doesn’t; the one heard not left at the lowest once it’s off',
    `${GAMING}
     ${WINDOWS}
     const AUTOPLAY = 'media.autoplay.default';
     const hadAutoplay = Services.prefs.prefHasUserValue(AUTOPLAY) ? Services.prefs.getIntPref(AUTOPLAY) : null;
     Services.prefs.setIntPref(AUTOPLAY, 0);
     const front = s.focusedTab();
     const loud = s.newTopTab();
     let quiet = null;
     try {
       s.load(loud, '${SIGN_IN}/media-session');
       await until(() => loud.gtab.soundPlaying, 20000).catch(() => expect(false, 'no sound'));
       quiet = s.newTopTab();
       s.load(quiet, '${OTHER_SITE}/done?quiet');
       await until(() => s.pidOf(quiet) && !quiet.gtab.hasAttribute('busy'), 20000).catch(() => expect(false, 'not loaded'));
       s.showTab(front);
       await wait(500);
       expect(loud.gtab.soundPlaying, 'no sound once it’s out of sight');
       const [heard, silent] = [s.pidOf(loud), s.pidOf(quiet)];
       expect(heard && silent && heard !== silent, 'not two processes: ' + heard + ', ' + silent);
       expect(s.gamingHeardPids().has(heard) && !s.gamingHeardPids().has(silent), 'the pages heard: ' + [...s.gamingHeardPids()].join() + ' (' + heard + ' plays)');
       g.turnOn();
       await until(() => g.state().active && priorityOf(heard) === BELOW_NORMAL && priorityOf(silent) === IDLE, 10000).catch(() => expect(false, 'the page heard: 0x' + priorityOf(heard).toString(16) + ', the silent one: 0x' + priorityOf(silent).toString(16)));
       g.set('efficiency', 2);
       await until(() => priority() === IDLE && priorityOf(heard) === BELOW_NORMAL, 10000).catch(() => expect(false, 'the whole browser, a page heard: the browser at 0x' + priority().toString(16) + ', the page at 0x' + priorityOf(heard).toString(16)));
       g.set('efficiency', 1);
       await until(() => priority() === BELOW_NORMAL && priorityOf(heard) === BELOW_NORMAL && priorityOf(silent) === IDLE, 10000).catch(() => expect(false, 'while it’s silent, a page heard: the browser at 0x' + priority().toString(16)));
       g.turnOff();
       await until(() => !g.state().on, 5000);
       await wait(1000);
       expect(priorityOf(heard) !== IDLE, 'the page heard left at the lowest');
     } finally {
       s.askToClose([loud, quiet].filter((t) => t && s.tabs.has(t.id)));
       if (hadAutoplay === null) Services.prefs.clearUserPref(AUTOPLAY);
       else Services.prefs.setIntPref(AUTOPLAY, hadAutoplay);
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode’s Efficiency mode: Pages only leaves the browser itself a step under the game; Whole browser while it’s silent, with nothing heard, has it at the lowest priority in efficiency mode, as Whole browser does; turned off, it’s as it was',
    `${GAMING}
     ${WINDOWS}
     const priorityWas = priority();
     const efficientWas = efficient();
     try {
       await until(() => !s.gamingHeardPids().size, 10000).catch(() => expect(false, 'a page is heard still'));
       g.set('efficiency', 0);
       g.turnOn();
       await until(() => g.state().active && priority() === BELOW_NORMAL && efficient(), 10000).catch(() => expect(false, 'pages only: the browser at 0x' + priority().toString(16)));
       g.set('efficiency', 1);
       await until(() => priority() === IDLE && efficient(), 10000).catch(() => expect(false, 'while it’s silent: the browser at 0x' + priority().toString(16)));
       g.set('efficiency', 0);
       await until(() => priority() === BELOW_NORMAL, 10000).catch(() => expect(false, 'pages only again: the browser at 0x' + priority().toString(16)));
       g.set('efficiency', 2);
       await until(() => priority() === IDLE && efficient(), 10000).catch(() => expect(false, 'the whole browser: at 0x' + priority().toString(16)));
       g.turnOff();
       await until(() => !g.state().on && priority() === priorityWas && efficient() === efficientWas, 5000).catch(() => expect(false, 'not as it was: 0x' + priority().toString(16)));
     } finally {
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode’s Hard memory limit: with it, Windows holds the browser’s memory to the limit while it makes way, more than the limit held by the browser itself and in use; turned off, its memory is its own again',
    `${GAMING}
     ${WINDOWS}
     const MB = 1024 * 1024;
     const Counters = new ctypes.StructType('PROCESS_MEMORY_COUNTERS', [{ cb: ctypes.uint32_t }, { faults: ctypes.uint32_t }, { peak: ctypes.size_t }, { inRam: ctypes.size_t }, { a: ctypes.size_t }, { b: ctypes.size_t }, { c: ctypes.size_t }, { d: ctypes.size_t }, { held: ctypes.size_t }, { peakHeld: ctypes.size_t }]);
     const GetMemory = k32.declare('K32GetProcessMemoryInfo', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t, Counters.ptr, ctypes.uint32_t);
     const GetLimits = k32.declare('GetProcessWorkingSetSizeEx', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t, ctypes.size_t.ptr, ctypes.size_t.ptr, ctypes.uint32_t.ptr);
     // This process's memory in RAM, MB; and the most Windows lets it have there (0: as much as it likes).
     const inRam = () => {
       const c = Counters();
       c.cb = Counters.size;
       return GetMemory(GetCurrentProcess(), c.address(), Counters.size) ? Math.round(Number(c.inRam) / MB) : 0;
     };
     const most = () => {
       const least = ctypes.size_t(0), top = ctypes.size_t(0), flags = ctypes.uint32_t(0);
       return GetLimits(GetCurrentProcess(), least.address(), top.address(), flags.address()) && flags.value & 4 ? Math.round(Number(top.value) / MB) : 0;
     };
     const all = () => Math.round((g.state().readings?.ram ?? 0) / MB);
     let hog = new Uint8Array(900 * MB).fill(1);
     const use = () => {
       let sum = 0;
       for (let i = 0; i < hog.length; i += 4096) sum += hog[i];
       return sum;
     };
     try {
       expect(settingsWas.ramHard === false, 'on to begin with');
       expect(most() === 0 && inRam() > 900, 'to begin with: ' + inRam() + ' MB in memory, held to ' + most());
       g.set('ramLimit', 1);
       g.set('ramHard', true);
       g.turnOn();
       await until(() => g.state().active && most() > 0 && most() < 1024, 10000).catch(() => expect(false, 'the browser not held to a share of it: ' + most()));
       await until(() => all() > 0 && all() <= 1024 && inRam() <= most(), 10000).catch(() => expect(false, 'the browser holds ' + all() + ' MB of 1024, itself ' + inRam() + ' of ' + most()));
       use();
       await wait(2500);
       expect(all() > 0 && all() <= 1024 && inRam() <= most(), 'in use, the browser holds ' + all() + ' MB of 1024, itself ' + inRam() + ' of ' + most());
       g.set('ramHard', false);
       await until(() => most() === 0, 10000).catch(() => expect(false, 'still held with the switch off: ' + most()));
       g.set('ramHard', true);
       await until(() => most() > 0 && inRam() <= most(), 10000).catch(() => expect(false, 'not held again: ' + most()));
       g.turnOff();
       await until(() => !g.state().on && most() === 0, 5000).catch(() => expect(false, 'still held once it’s off: ' + most()));
       use();
       expect(inRam() > 900, 'its memory not its own again: ' + inRam() + ' MB');
     } finally {
       hog = null;
       Cu.forceGC(); // (its 900 MB let go of now, not in the middle of the next check)
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode and a process started while the browser makes way: Windows starts it at the browser’s lowered priority, and it’s neither taken for a page that’s heard (held back as the other pages are) nor left lowered once gaming mode is off',
    `${GAMING}
     ${WINDOWS}
     const CORE = ['gpu', 'rdd', 'socket', 'utility', 'extension', 'gmpPlugin', 'forkServer'];
     const children = async () => (await ChromeUtils.requestProcInfo()).children.map((c) => ({ pid: c.pid, type: c.type }));
     const hex = (list) => list.map((c) => c.type + ' 0x' + priorityOf(c.pid).toString(16)).join(', ');
     const front = s.focusedTab();
     const priorityWas = priority();
     let born = null;
     try {
       const before = await children();
       const there = new Set(before.map((c) => c.pid));
       const lowered = new Set(before.filter((c) => priorityOf(c.pid) === BELOW_NORMAL).map((c) => c.pid));
       g.turnOn();
       await until(() => g.state().active && priority() === BELOW_NORMAL, 10000).catch(() => expect(false, 'not making way'));
       born = s.newTopTab();
       s.load(born, '${OTHER_SITE}/done?born');
       await until(() => s.pidOf(born) && !born.gtab.hasAttribute('busy'), 20000).catch(() => expect(false, 'not loaded'));
       s.showTab(front);
       let pages = [];
       for (let i = 0; i < 60 && !pages.length; i++) {
         pages = (await children()).filter((c) => !there.has(c.pid) && !CORE.includes(c.type));
         if (!pages.length) await wait(250);
       }
       expect(pages.length > 0, 'no process started meanwhile');
       await until(() => pages.every((c) => [0, IDLE].includes(priorityOf(c.pid))), 10000).catch(() => expect(false, 'started meanwhile, not held back as a page: ' + hex(pages)));
       g.turnOff();
       await until(() => !g.state().on && priority() === priorityWas, 5000).catch(() => expect(false, 'the browser not as it was'));
       await wait(1500);
       const left = (await children()).filter((c) => !lowered.has(c.pid) && priorityOf(c.pid) === BELOW_NORMAL);
       expect(!left.length, 'left at the priority they began at: ' + hex(left));
     } finally {
       if (born && s.tabs.has(born.id)) s.askToClose([born]);
       putBack();
       k32.close();
     }`,
    WINDOWS_ALONE,
  ],
  [
    'gaming mode turns on by itself for a listed game that comes to the front, stays on while it runs, a look every couple of seconds, and is off once it’s ended',
    `${GAMING}
     const { GamingLinux } = ChromeUtils.importESModule('chrome://mosaic/content/modules/GamingLinux.sys.mjs');
     const { onScreen } = g;
     const { front } = GamingLinux;
     const GAME = 4194999; // (no process has this number: Linux's go up to 4194304)
     let runs = true;
     let looks = 0;
     GamingLinux.front = async ({ game }) => {
       looks++;
       await wait(20); // (as long as a look at all the processes takes)
       return { window: { pid: runs ? GAME : 0, program: runs ? 'some' : '', ours: false, fullScreen: false }, gameRunning: runs && game === GAME };
     };
     g.onScreen = () => true; // (headless, it looks for no game)
     try {
       g.set('left', []);
       g.set('games', ['some']);
       await until(() => g.state().on, 5000).catch(() => expect(false, 'not on for it'));
       const before = looks;
       for (let i = 0; i < 25; i++) {
         await wait(200);
         const { on, why, program } = g.state();
         expect(on && why === 'auto' && program === 'some', 'off again while it runs, after ' + (looks - before) + ' looks');
       }
       expect(looks - before <= 6, looks - before + ' looks in 5 seconds');
       runs = false;
       await until(() => !g.state().on, 6000).catch(() => expect(false, 'still on once it’s ended'));
     } finally {
       GamingLinux.front = front;
       g.onScreen = onScreen;
       putBack();
     }`,
    { onlyOnLinux: 'the game in front is made up in the place of what Linux says' },
  ],
  [
    'gaming mode: a program that’s running picked for one of its lists: those running looked up, each once and never the browser; offered but for those listed already; one added goes in the list, and Escape puts them away',
    `${GAMING}
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const found = await g.running();
     const names = found.map(({ program }) => program);
     const own = Services.dirsvc.get('XREExeF', Ci.nsIFile).leafName.toLowerCase().replace(/\\.exe$/, '');
     expect(Array.isArray(found) && names.every((name) => name && name === name.toLowerCase() && !/[\\\\/]/.test(name)), 'not programs’ names: ' + JSON.stringify(names));
     expect(new Set(names).size === names.length && !names.some((name) => name.replace(/\\.exe$/, '') === own), 'one twice, or the browser: ' + JSON.stringify(names));
     const { running } = g;
     let tab = null;
     try {
       g.set('games', [named('listed.exe')]);
       g.set('left', []);
       g.running = async () => [{ program: named('some.exe'), title: 'Some Game' }, { program: named('listed.exe'), title: '' }, { program: named('other.exe'), title: '' }];
       tab = s.newTopTab();
       s.load(tab, SETTINGS_URL);
       const $ = (id) => tab.gtab.linkedBrowser.contentDocument?.getElementById(id);
       await until(() => $('gaming-games')?.children.length === 1, 30000).catch(() => expect(false, 'its list isn’t there'));
       const [choose, list] = [$('gaming-games-choose-running'), $('gaming-games-running')];
       expect(list.hidden && choose.textContent && choose.getAttribute('aria-expanded') === 'false', 'open to begin with, or no button');
       choose.click();
       await until(() => !list.hidden, 5000).catch(() => expect(false, 'nothing offered'));
       const offered = [...list.querySelectorAll('bdi')].map((el) => el.textContent);
       expect(offered.join() === [named('some.exe'), named('other.exe')].join(), 'offered: ' + offered);
       expect(list.textContent.includes('Some Game') && choose.getAttribute('aria-expanded') === 'true', 'no title, or not said to be open');
       list.querySelector('button').click();
       await until(() => g.settings().games.includes(named('some.exe')) && list.hidden, 5000).catch(() => expect(false, 'not added: ' + g.settings().games));
       await until(() => $('gaming-games').children.length === 2, 5000).catch(() => expect(false, 'not in its list on the page'));
       choose.click();
       await until(() => !list.hidden, 5000);
       expect(list.querySelectorAll('button').length === 1, 'offered though it’s listed');
       list.dispatchEvent(new (tab.gtab.linkedBrowser.contentWindow.KeyboardEvent)('keydown', { key: 'Escape', bubbles: true }));
       expect(list.hidden && choose.getAttribute('aria-expanded') === 'false', 'Escape doesn’t put them away');
       g.running = async () => [];
       $('gaming-left-choose-running').click();
       await until(() => !$('gaming-left-running').hidden, 5000);
       expect(!$('gaming-left-running').querySelector('button') && $('gaming-left-running').textContent.trim(), 'nothing said of there being none');
     } finally {
       g.running = running;
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       putBack();
     }`,
  ],
  [
    'gaming mode’s download speed: a download is held to it while the browser makes way, and goes on at its own speed once it’s off',
    `${GAMING}
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const MB = 1024 * 1024;
     const target = PathUtils.join(PathUtils.tempDir, 'pb-gaming-' + Date.now() + '.bin');
     const list = await Downloads.getList(Downloads.ALL);
     let download = null;
     try {
       g.set('downLimit', 512);
       g.turnOn();
       await until(() => g.state().active, 8000).catch(() => expect(false, 'not making way'));
       // (16 MB the server sends in 4 seconds or so. Held, it comes in short runs with pauses between, the first of them before the browser's seen it going: so what comes in 3 seconds after the first second, by the clock, however long they took: some 1.5 MB, not the rest of it.)
       download = await Downloads.createDownload({ source: '${SIGN_IN}/pb-gaming-file?' + Date.now(), target });
       await list.add(download);
       download.start().catch(() => {});
       await until(() => download.currentBytes > 0, 15000).catch(() => expect(false, 'nothing downloaded'));
       await wait(1000);
       const [from, began] = [download.currentBytes, Date.now()];
       await wait(3000);
       const [came, seconds] = [download.currentBytes - from, (Date.now() - began) / 1000];
       expect(!download.succeeded && came < seconds * MB + MB, 'not held to 512 KB a second: ' + came + ' bytes in ' + seconds + ' seconds, after ' + from);
       g.turnOff();
       await until(() => download.succeeded, 30000).catch(() => expect(false, 'not finished once it’s off: ' + download.currentBytes + ' bytes'));
       const size = (await IOUtils.stat(target)).size;
       expect(size === 16 * MB, 'not all of it: ' + size);
     } finally {
       if (download) {
         await download.finalize(true).catch(() => {});
         await list.remove(download).catch(() => {});
       }
       await IOUtils.remove(target, { ignoreAbsent: true }).catch(() => {});
       putBack();
     }`,
  ],
  [
    'gaming mode’s download speed on Linux: one from a link, going already, is held to it, and its connection keeps little unread meanwhile; let go on, it finishes',
    `${GAMING}
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const list = await Downloads.getList(Downloads.ALL);
     const url = '${SIGN_IN}/pb-gaming-file?' + Date.now();
     // (What's come and not been read, on the browser's connections to the test's server: port 2830.)
     const unread = async () => {
       const text = new TextDecoder().decode(await IOUtils.read('/proc/self/net/tcp', { maxBytes: 1024 * 1024 }));
       const lines = text.split('\\n').map((line) => line.trim().split(/\\s+/)).filter((line) => line[2]?.endsWith(':0B0E'));
       return Math.max(0, ...lines.map((line) => parseInt(line[4].split(':')[1], 16)));
     };
     let tab = null;
     let download = null;
     try {
       g.set('downLimit', 512);
       tab = s.openTab(url, { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       download = await until(async () => (await list.getAll()).find((d) => d.source.url === url && d.currentBytes > 0), 15000);
       g.turnOn();
       await until(() => g.state().active, 8000).catch(() => expect(false, 'not making way'));
       await wait(1000);
       const [from, began] = [download.currentBytes, Date.now()];
       let most = 0;
       while (Date.now() - began < 4000) {
         await wait(100);
         most = Math.max(most, await unread());
       }
       const [came, seconds] = [download.currentBytes - from, (Date.now() - began) / 1000];
       expect(!download.succeeded && came < seconds * 1024 * 1024, 'not held to 512 KB a second: ' + came + ' bytes in ' + seconds + ' seconds, after ' + from);
       expect(most < 512 * 1024, 'its connection kept ' + most + ' bytes unread');
       g.turnOff();
       await until(() => download.succeeded, 20000).catch(() => expect(false, 'not finished once it’s off: ' + download.currentBytes + ' bytes'));
     } finally {
       if (download) {
         await download.finalize(true).catch(() => {});
         await list.remove(download).catch(() => {});
         await IOUtils.remove(download.target.path, { ignoreAbsent: true }).catch(() => {});
       }
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       putBack();
     }`,
    { onlyOnLinux: 'it asks Linux what the connection keeps' },
  ],
  [
    'gaming mode’s upload speed: what’s uploaded is held to it while the browser makes way, and not once it’s off',
    `${GAMING}
     const body = new Uint8Array(512 * 1024).fill(7);
     const upload = async () => {
       const began = Date.now();
       const answer = await fetch('${SIGN_IN}/pb-gaming-upload?' + Date.now(), { method: 'POST', body }).then((r) => r.json());
       return { ms: Date.now() - began, bytes: answer.bytes };
     };
     try {
       g.set('upLimit', 128);
       g.turnOn();
       await until(() => g.state().active, 8000).catch(() => expect(false, 'not making way'));
       // (512 KB at 128 KB a second: some 4 seconds.)
       const held = await upload();
       expect(held.bytes === body.length, 'not all uploaded: ' + held.bytes);
       expect(held.ms > 2000, 'not held to 128 KB a second: 512 KB in ' + held.ms + ' ms');
       g.turnOff();
       await until(() => !g.state().on, 5000);
       // (The quickest of three: one can meet the computer standing still.)
       let free = await upload();
       for (let i = 0; i < 2 && free.ms >= 2000; i++) free = await upload();
       expect(free.bytes === body.length && free.ms < 2000, 'held once it’s off: ' + free.ms + ' ms');
     } finally {
       putBack();
     }`,
  ],
  [
    'gaming mode on Linux: the browser’s own unit of systemd’s has less of the processor while it makes way, and its limits, and is as it was once it’s off; with no systemd to ask, it makes way all the same',
    `${GAMING}
     const { GamingLinux, unitIn } = ChromeUtils.importESModule('chrome://mosaic/content/modules/GamingLinux.sys.mjs');
     const text = async (path) => new TextDecoder().decode(await IOUtils.read(path, { maxBytes: 4096 }));
     const group = async () => '/sys/fs/cgroup' + /^0::(.*)$/m.exec(await text('/proc/self/cgroup'))[1];
     const now = async (file) => (await text((await group()) + '/' + file).catch(() => '')).trim();
     const eventually = async (test) => { for (let i = 0; i < 40; i++) { if (await test()) return true; await wait(200); } return false; };
     try {
       const front = await GamingLinux.front({ games: [], game: 0 });
       expect(!front.gameRunning && front.window.ours === false, 'what’s in front: ' + JSON.stringify(front));
       const pid = Services.appinfo.processID;
       const m = await GamingLinux.measure({ pids: [pid], gpu: true });
       expect(m.cores >= 1 && m.cpu[pid] > 0 && m.ram[pid] > 10e6 && m.held[pid] >= m.ram[pid], 'its readings: ' + JSON.stringify(m));
       g.set('cpuLimit', 50);
       g.set('ramLimit', 16);
       g.set('ramHard', true);
       g.turnOn();
       await until(() => g.state().active, 8000).catch(() => expect(false, 'not making way'));
       // (Its own unit: where there's a systemd of the user's to ask for one, not in every container.)
       if (await eventually(async () => unitIn(await text('/proc/self/cgroup'))?.own)) {
         expect(await eventually(async () => (await now('cpu.weight')) === '40'), 'its share of the processor: ' + (await now('cpu.weight')));
         expect(/^\\d+ \\d+$/.test(await now('cpu.max')) && (await now('memory.high')) === String(16 * 1024 ** 3), 'its limits: ' + (await now('cpu.max')) + ', ' + (await now('memory.high')));
         g.turnOff();
         // (Some systemds take the processor's files away once none there needs them: no limit either.)
         expect(await eventually(async () => ['100', ''].includes(await now('cpu.weight')) && /^(max|$)/.test(await now('cpu.max')) && ['max', ''].includes(await now('memory.high'))), 'not as it was: ' + (await now('cpu.weight')) + ', ' + (await now('cpu.max')) + ', ' + (await now('memory.high')));
       }
     } finally {
       putBack();
     }`,
    { onlyOnLinux: 'it asks Linux itself what was done to the browser (its control group)' },
  ],
  [
    'gaming mode puts to rest only tabs out of sight: not the one showing, a pinned one or one asleep already',
    `${GAMING}
     const front = s.focusedTab();
     const away = s.newTopTab();
     const pinned = s.newTopTab();
     const asleep = s.newTopTab();
     const others = [away, pinned, asleep];
     try {
       for (const tab of others) s.load(tab, 'https://example.org/');
       await until(() => others.every((t) => s.urlOf(t) === 'https://example.org/' && !t.gtab.hasAttribute('busy')), 20000).catch(() => expect(false, 'not loaded'));
       s.pinGroup(s.groupForTab(pinned.id).id, true);
       s.showTab(front);
       await wait(300);
       s.sleepTab(asleep);
       await until(() => s.asleep(asleep));
       const ids = () => s.tabsToRestForGaming().map((t) => t.id);
       expect(ids().includes(away.id), 'a tab out of sight isn’t: ' + ids().join());
       expect(!ids().includes(front.id), 'the tab showing is');
       expect(!ids().includes(pinned.id), 'a pinned tab is');
       expect(!ids().includes(asleep.id), 'a tab asleep already is');
     } finally {
       if (s.groupForTab(pinned.id)?.pinned) s.pinGroup(s.groupForTab(pinned.id).id, false);
       s.askToClose(others.filter((t) => s.tabs.has(t.id)));
       putBack();
     }`,
  ],
  [
    'gaming mode’s settings: each limit one of its choices (a select’s text taken as its number), switches only true or false and programs left out kept in lower case',
    `${GAMING}
     try {
       g.set('cpuLimit', 7);
       expect(g.settings().cpuLimit === settingsWas.cpuLimit, 'a limit not among its choices kept');
       g.set('cpuLimit', '15');
       expect(g.settings().cpuLimit === 15, 'a select’s text not taken: ' + g.settings().cpuLimit);
       g.set('vramLimit', '0.5');
       expect(g.settings().vramLimit === 0.5, 'half a GB not taken');
       g.set('frameRate', 'fast');
       expect(g.settings().frameRate === settingsWas.frameRate, 'a frame rate that isn’t one kept');
       g.set('yieldCpu', 'yes');
       expect(g.settings().yieldCpu === false, 'a switch set to something not true');
       expect(settingsWas.efficiency === 0, 'Efficiency mode isn’t Pages only to begin with: ' + settingsWas.efficiency);
       g.set('efficiency', '2');
       expect(g.settings().efficiency === 2, 'Whole browser not taken');
       g.set('efficiency', 3);
       expect(g.settings().efficiency === 2, 'an efficiency mode that isn’t one kept');
       g.set('ramHard', true);
       expect(g.settings().ramHard === true, 'Hard memory limit not kept');
       g.set('ramHard', 1);
       expect(g.settings().ramHard === false, 'Hard memory limit set to something not true');
       g.leaveOut('Game.EXE');
       expect(g.settings().left.includes(named('game.exe')), 'not left out in lower case: ' + g.settings().left.join());
       g.set('left', []);
       expect(g.settings().left.length === 0, 'not brought back');
       g.set('nonsense', true);
       expect(!('nonsense' in g.settings()), 'a setting it hasn’t kept');
     } finally {
       putBack();
     }`,
  ],
  [
    'gaming mode’s programs: one typed or picked is kept by its file’s name (lower case, with .exe) and what’s no file’s name isn’t; a program is in one list at most; a listed game counts in a window too, one left out never, and any other only full screen with the switch on',
    `${GAMING}
     const { gameInFront } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Gaming.sys.mjs');
     try {
       g.set('games', []);
       g.set('left', []);
       expect(g.addGame('CS2') === named('cs2.exe'), 'a name without .exe');
       expect(g.addGame('Saver.SCR') === 'saver.scr', 'a program’s file that ends otherwise');
       g.removeProgram('games', 'saver.scr');
       expect(g.addGame('"C:\\\\Games\\\\Witcher 3\\\\bin\\\\Witcher3.exe"') === named('witcher3.exe'), 'a path as copied, in quotes');
       expect(g.addGame('D:/Steam/cs2.exe') === named('cs2.exe') && g.settings().games.join() === [named('cs2.exe'), named('witcher3.exe')].join(), 'listed twice: ' + g.settings().games.join());
       for (const not of ['', '   ', '.exe', 'a<b.exe', 'what?', 'C:\\\\Games\\\\']) expect(g.addGame(not) === '' && g.leaveOut(not) === '', 'taken as a program: ' + not);
       expect(g.settings().games.length === 2 && g.settings().left.length === 0, 'something that’s no program kept');
       g.leaveOut('CS2.exe');
       expect(g.settings().left.join() === named('cs2.exe') && g.settings().games.join() === named('witcher3.exe'), 'left out, it’s still a game: ' + g.settings().games.join());
       g.addGame('cs2');
       expect(g.settings().left.length === 0 && g.settings().games.join() === [named('witcher3.exe'), named('cs2.exe')].join(), 'a game, it’s still left out: ' + g.settings().left.join());
       g.removeProgram('games', named('witcher3.exe'));
       expect(g.settings().games.join() === named('cs2.exe'), 'not taken out: ' + g.settings().games.join());
       g.leaveOut('vlc.exe');
       g.set('auto', true);
       let now = g.settings();
       const win = (program, fullScreen, ours = false) => ({ pid: 1, program: named(program.toLowerCase()), fullScreen, ours });
       expect(gameInFront(now, win('CS2.exe', false))?.listed === true, 'a listed game in a window isn’t one');
       expect(gameInFront(now, win('vlc.exe', true)) === null, 'a program left out is a game');
       expect(gameInFront(now, win('other.exe', true))?.listed === false, 'a full-screen program isn’t a game');
       expect(gameInFront(now, win('other.exe', false)) === null, 'any program in a window is a game');
       expect(gameInFront(now, win('cs2.exe', false, true)) === null && gameInFront(now, null) === null && gameInFront(now, win('', true)) === null, 'the browser, no window or a program with no name is a game');
       g.set('auto', false);
       now = g.settings();
       expect(gameInFront(now, win('other.exe', true)) === null, 'a full-screen program is a game with the switch off');
       expect(gameInFront(now, win('cs2.exe', false))?.listed === true, 'a listed game isn’t one with the switch off');
     } finally {
       putBack();
     }`,
  ],
  [
    'the gaming button: there only while gaming mode is on, left of the media button; its menu has what it’s doing, the readings and Turn off; right-clicked, Remove from toolbar takes it out of the strip',
    `${GAMING}
     const doc = s.shellView.frame.contentDocument;
     const button = doc.getElementById('gaming');
     const items = () => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].map((b) => b.textContent.trim());
     const item = (label) => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.trim() === label);
     try {
       g.set('button', true);
       expect(button.hidden, 'shown while it’s off');
       expect(button.nextElementSibling === doc.getElementById('media'), 'not left of the media button');
       g.turnOn();
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'not shown while it’s on'));
       expect(button.dataset.tip === 'Gaming mode is on', 'its hint: ' + button.dataset.tip);
       button.click();
       await until(() => s.menu?.kind === 'gaming' && items().length > 0, 5000).catch(() => expect(false, 'no menu: ' + s.menu?.kind));
       for (const label of ['Gaming mode is on', 'Turn off', 'Gaming mode settings']) expect(items().includes(label), 'no ' + label + ': ' + items().join(' | '));
       // (Not every graphics card's driver tells, on Linux.)
       await until(() => ['Processor', 'Memory', ...(LINUX ? [] : ['Graphics card', 'Graphics memory'])].every((name) => items().some((i) => i.startsWith(name) && !i.endsWith('Measuring…'))), 10000).catch(() => expect(false, 'its readings: ' + items().join(' | ')));
       s.closeMenu({ refocus: false });
       button.dispatchEvent(new doc.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }));
       await until(() => s.menu?.kind === 'gaming-button', 5000).catch(() => expect(false, 'no menu of its own'));
       expect(items().join(' | ') === 'Move to sidebar | Remove from toolbar', 'its own menu: ' + items().join(' | '));
       item('Remove from toolbar').click();
       await until(() => button.hidden && g.settings().button === false && g.state().on, 5000).catch(() => expect(false, 'not taken out of the strip'));
       g.set('button', true);
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'not back'));
       g.turnOff();
       await until(() => button.hidden, 5000).catch(() => expect(false, 'shown once it’s off'));
     } finally {
       putBack();
     }`,
  ],
  [
    'the sidebar’s Gaming mode panel: off to begin with; turned on, it says what gaming mode is doing, and its button turns it on and off',
    `${GAMING}
     const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const panelWas = Sidebar.settings().panels.gaming;
     const doc = () => s.sidebarView.frame.contentDocument;
     const status = () => doc().querySelector('.gaming-status')?.textContent ?? '';
     try {
       expect(panelWas === false, 'on to begin with');
       expect(!s.sidebarPanels().includes('gaming'), 'in the sidebar while it’s off');
       Sidebar.set('panel.gaming', true);
       await until(() => s.sidebarPanels().includes('gaming'), 5000).catch(() => expect(false, 'not in the sidebar: ' + s.sidebarPanels().join()));
       s.showSidebarPanel('gaming');
       await until(() => status() === 'Gaming mode is off', 8000).catch(() => expect(false, 'what it says: ' + status()));
       const toggle = doc().querySelector('.gaming-toggle');
       expect(toggle.textContent === 'Turn on', 'its button: ' + toggle.textContent);
       toggle.click();
       await until(() => g.state().on && status() === 'Gaming mode is on' && toggle.textContent === 'Turn off', 5000).catch(() => expect(false, 'not turned on: ' + status()));
       await until(() => [4, LINUX ? 2 : 4].includes(doc().querySelectorAll('.gaming-readings dd').length), 5000).catch(() => expect(false, 'no readings'));
       toggle.click();
       await until(() => !g.state().on && status() === 'Gaming mode is off', 5000).catch(() => expect(false, 'not turned off: ' + status()));
     } finally {
       s.hideSidebarPanel();
       Sidebar.set('panel.gaming', panelWas);
       putBack();
     }`,
  ],
  [
    'Settings > Gaming mode: a limit chosen there kept, Efficiency mode chosen only with Let the game go first on and Hard memory limit only with a memory limit, Turn on and Turn off, a program left out listed with Turn on for it again; a game typed or its file picked listed with Remove, and in one list at most',
    `${GAMING}
     let tab = null;
     try {
       g.leaveOut('game.exe');
       s.openSettingsPage('gaming');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const select = await until(() => doc()?.querySelector('[data-setting="gaming.cpuLimit"]'), 10000).catch(() => expect(false, 'no Processor limit'));
       await until(() => doc().getElementById('gaming').classList.contains('shown'), 5000).catch(() => expect(false, 'not its section'));
       expect(select.value === String(settingsWas.cpuLimit), 'its Processor limit: ' + select.value);
       select.value = '25';
       const win = doc().defaultView;
       select.dispatchEvent(new win.Event('change', { bubbles: true }));
       await until(() => g.settings().cpuLimit === 25, 5000).catch(() => expect(false, 'not kept: ' + g.settings().cpuLimit));
       const efficiency = doc().querySelector('[data-setting="gaming.efficiency"]');
       expect([...efficiency.options].map((o) => o.textContent).join(' / ') === 'Pages only / Whole browser, while it’s silent / Whole browser' && efficiency.value === '0' && !efficiency.disabled, 'Efficiency mode: ' + [...efficiency.options].map((o) => o.textContent).join(' / ') + ', ' + efficiency.value);
       efficiency.value = '1';
       efficiency.dispatchEvent(new win.Event('change', { bubbles: true }));
       await until(() => g.settings().efficiency === 1, 5000).catch(() => expect(false, 'Efficiency mode not kept: ' + g.settings().efficiency));
       doc().querySelector('[data-setting="gaming.yieldCpu"]').click();
       await until(() => !g.settings().yieldCpu && efficiency.disabled, 5000).catch(() => expect(false, 'Efficiency mode to choose with Let the game go first off'));
       doc().querySelector('[data-setting="gaming.yieldCpu"]').click();
       await until(() => g.settings().yieldCpu && !efficiency.disabled, 5000).catch(() => expect(false, 'Efficiency mode not to choose again'));
       const hard = doc().querySelector('[data-setting="gaming.ramHard"]');
       expect(hard.disabled && !hard.checked, 'Hard memory limit to turn on with no memory limit');
       const memory = doc().querySelector('[data-setting="gaming.ramLimit"]');
       memory.value = '2';
       memory.dispatchEvent(new win.Event('change', { bubbles: true }));
       await until(() => g.settings().ramLimit === 2 && !hard.disabled, 5000).catch(() => expect(false, 'Hard memory limit not to turn on with a memory limit'));
       hard.click();
       await until(() => g.settings().ramHard === true, 5000).catch(() => expect(false, 'Hard memory limit not kept from it'));
       doc().getElementById('gaming-turn-on').click();
       await until(() => g.state().on && !doc().getElementById('gaming-turn-off').hidden && doc().getElementById('gaming-now').textContent === 'Gaming mode is on', 5000).catch(() => expect(false, 'not turned on from it'));
       doc().getElementById('gaming-turn-off').click();
       await until(() => !g.state().on && !doc().getElementById('gaming-turn-on').hidden, 5000).catch(() => expect(false, 'not turned off from it'));
       const left = doc().getElementById('gaming-left');
       await until(() => !left.hidden && left.textContent.includes(named('game.exe')), 5000).catch(() => expect(false, 'the program left out isn’t listed'));
       [...left.querySelectorAll('button')].find((b) => b.textContent === 'Turn on for it again').click();
       await until(() => !g.settings().left.includes(named('game.exe')) && left.hidden, 5000).catch(() => expect(false, 'not brought back'));
       const games = doc().getElementById('gaming-games');
       const field = doc().getElementById('gaming-games-program');
       const note = doc().getElementById('gaming-games-note');
       const add = (list, text) => {
         doc().getElementById('gaming-' + list + '-program').value = text;
         doc().getElementById('gaming-' + list + '-form').requestSubmit();
       };
       expect(games.hidden, 'games listed to begin with');
       add('games', 'a<b');
       await until(() => note.textContent === 'That isn’t a program’s file name.' && field.getAttribute('aria-invalid') === 'true', 5000).catch(() => expect(false, 'what’s no file’s name taken: ' + note.textContent));
       add('games', 'CS2');
       await until(() => g.settings().games.includes(named('cs2.exe')) && !games.hidden && games.textContent.includes(named('cs2.exe')) && field.value === '' && !note.textContent, 5000).catch(() => expect(false, 'the game typed isn’t listed'));
       add('left', 'C:\\\\Games\\\\CS2.exe');
       await until(() => g.settings().left.includes(named('cs2.exe')) && !g.settings().games.length && games.hidden && !left.hidden && left.textContent.includes(named('cs2.exe')), 5000).catch(() => expect(false, 'left out, it’s still listed as a game'));
       s.pickFile = async () => 'D:\\\\Steam\\\\steamapps\\\\common\\\\Counter-Strike\\\\CS2.exe';
       doc().getElementById('gaming-games-choose').click();
       await until(() => g.settings().games.includes(named('cs2.exe')) && !g.settings().left.length && !games.hidden && left.hidden, 5000).catch(() => expect(false, 'the game picked isn’t listed'));
       [...games.querySelectorAll('button')].find((b) => b.textContent === 'Remove' && b.getAttribute('aria-label') === 'Remove ' + named('cs2.exe')).click();
       await until(() => !g.settings().games.length && games.hidden, 5000).catch(() => expect(false, 'the game isn’t removed'));
     } finally {
       delete s.pickFile;
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       putBack();
     }`,
  ],
];
