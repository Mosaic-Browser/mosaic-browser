/**
 * @file
 * Gaming mode's part on Linux (modules/GamingLinux.sys.mjs), what of it needs
 * no browser: which process is a game, by the command it was started with; the
 * browser's unit and what's asked of systemd for it; and /proc's files read.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const linux = ours('modules/GamingLinux.sys.mjs');
const STEAM = '/home/me/.local/share/Steam';
const COMMON = `${STEAM}/steamapps/common`;
const reaper = (id, ...command) => [`${STEAM}/ubuntu12_32/reaper`, 'SteamLaunch', `AppId=${id}`, '--', ...command];
const PROTON = [
  `${STEAM}/ubuntu12_32/steam-launch-wrapper`,
  '--',
  `${COMMON}/SteamLinuxRuntime_sniper/_v2-entry-point`,
  '--verb=waitforexitandrun',
  '--',
  `${COMMON}/Proton - Experimental/proton`,
  'waitforexitandrun',
];

test('a game is known by how it was started: by Steam, or by Proton outside it', () => {
  const { programOf } = linux;
  const game = (name) => ({ name, game: true });
  assert.deepEqual(
    programOf(reaper(1086940, ...PROTON, `${COMMON}/Baldurs Gate 3/bin/bg3_dx11.exe`)),
    game('bg3_dx11'),
  );
  assert.deepEqual(
    programOf(reaper(730, `${COMMON}/Counter-Strike Global Offensive/game/cs2.sh`, '-novid')),
    game('cs2.sh'),
  );
  // A disk of games of its own; and a game added to Steam by hand.
  assert.deepEqual(
    programOf(reaper(570, '/mnt/games/SteamLibrary/steamapps/common/dota 2 beta/game/dota.sh')),
    game('dota.sh'),
  );
  assert.deepEqual(programOf(reaper(3000000001, '/opt/My Game/Run Me')), game('run me'));
  // Heroic and Lutris, by Proton.
  assert.deepEqual(
    programOf([
      'python3',
      '/home/me/.config/heroic/tools/proton/GE-Proton/proton',
      'waitforexitandrun',
      '/home/me/Games/Heroic/Hades/x64/Hades.exe',
    ]),
    game('hades'),
  );
  // What's no game: any other program, Steam itself, and what it runs with Proton before a game.
  for (const [args, name] of [
    [['/usr/bin/mpv', '--fs', '/home/me/film.mkv'], 'mpv'],
    [[`${STEAM}/ubuntu12_32/steam`, '-srt-logger-opened'], 'steam'],
    [['C:\\windows\\system32\\services.exe'], 'services'],
    [reaper(228980, ...PROTON, `${STEAM}/legacycompat/iscriptevaluator.exe`), 'iscriptevaluator'],
    [[''], ''],
  ])
    assert.deepEqual(programOf(args), { name, game: false }, args.join(' '));
});

test('a program that’s written over its own command is known by its file', () => {
  const { programOf } = linux;
  const discord = '/home/me/.config/discord/0.0.99/discord';
  for (const [command, name] of [
    [`${discord} --type=gpu-process --shared-files --path=/opt/lib/libopenh264.so --lang=en-US`, 'discord'],
    [`${discord} --url --`, 'discord'],
    ['/usr/bin/konsole', 'konsole'],
    ['/opt/My Game - Deluxe/Run Me', 'run me'],
  ])
    assert.deepEqual(programOf([command, '', '']), { name, game: false }, command);
  // (One in its parts, as usual: a dash in its file's name is its own.)
  assert.deepEqual(programOf(['/opt/odd -name', '--windowed', '']), { name: 'odd -name', game: false });
});

test('of the games running: the one it’s on for, then one listed, then the first started', () => {
  const { gameAmong } = linux;
  const running = new Map([
    [900, { name: 'hades', game: true }],
    [40, { name: 'mpv', game: false }],
    [700, { name: 'bg3', game: true }],
    [701, { name: 'bg3', game: true }],
    [50, { name: '', game: false }],
  ]);
  assert.equal(gameAmong(running, [], 0)?.pid, 700);
  assert.equal(gameAmong(running, [], 900)?.pid, 900);
  assert.equal(gameAmong(running, ['hades'], 0)?.pid, 900);
  assert.deepEqual(gameAmong(running, ['mpv'], 0), { pid: 40, program: 'mpv', game: false });
  assert.equal(gameAmong(new Map([[40, { name: 'mpv', game: false }]]), [], 0), null);
});

test('the browser’s unit: its own as the desktop starts it, another program’s from a terminal, or none', () => {
  const { unitIn } = linux;
  const at = (unit) => `0::/user.slice/user-1000.slice/user@1000.service/app.slice/${unit}\n`;
  for (const own of [
    'app-mosaic\\x2dbrowser@c88c2f.service',
    'app-mosaic\\x2dbrowser-9086.scope',
    'app-gnome-mosaic\\x2dbrowser-12.scope',
  ])
    assert.deepEqual(unitIn(at(own)), { unit: own, own: true });
  assert.deepEqual(unitIn(at('app-org.kde.konsole@6ce4.service')), {
    unit: 'app-org.kde.konsole@6ce4.service',
    own: false,
  });
  assert.equal(unitIn('0::/\n'), null);
  assert.equal(unitIn(''), null);
});

test('what’s asked of systemd: a smaller share, the limits in its measures, and all put back', () => {
  const { propertiesFor } = linux;
  const none = { CPUWeight: '[not set]', CPUQuotaPerSecUSec: 'infinity', MemoryHigh: 'infinity' };
  const asked = { cpu: true, whole: 0, heard: false, cpuLimit: 0, ramLimit: 0, cores: 20 };
  const set = (more, had = none) => propertiesFor({ ...asked, ...more }, had).join(' ');
  assert.equal(set({}), 'CPUWeight=40 CPUQuota= MemoryHigh=infinity');
  assert.equal(set({ whole: 2, heard: true }), 'CPUWeight=10 CPUQuota= MemoryHigh=infinity');
  assert.equal(set({ whole: 1 }), 'CPUWeight=10 CPUQuota= MemoryHigh=infinity');
  assert.equal(set({ whole: 1, heard: true }), 'CPUWeight=40 CPUQuota= MemoryHigh=infinity');
  // (A tenth of twenty cores is two whole ones.)
  assert.equal(set({ cpuLimit: 10, ramLimit: 2 * 1024 ** 3 }), 'CPUWeight=40 CPUQuota=200% MemoryHigh=2147483648');
  assert.equal(set({ cpu: false, cpuLimit: 5, cores: 1 }), 'CPUWeight= CPUQuota=5% MemoryHigh=infinity');
  // The user's own limits are theirs.
  const had = { CPUWeight: '200', CPUQuotaPerSecUSec: '2s', MemoryHigh: '4294967296' };
  assert.equal(set({ cpuLimit: 10, ramLimit: 1 }, had), 'CPUWeight=40');
  assert.equal(set({ cpu: false }, had), 'CPUWeight=200');
});

test('a connection found in the system’s list by its port: open ones alone', () => {
  const list = [
    '  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode',
    '   0: 0100007F:0B0E 00000000:0000 0A 00000000:00000000 00:00000000 00000000  1000        0 111 1 0 100 0 0 10 0',
    '   1: 0100007F:C350 0100007F:0B0E 01 00000000:00000000 00:00000000 00000000  1000        0 222 1 0 20 4 30 10 -1',
    '   2: 0100007F:C351 0100007F:0B0E 06 00000000:00000000 00:00000000 00000000  1000        0 333 1 0 20 4 30 10 -1',
    '   3: 0100007F:0050 0100007F:0B0E 01 00000000:00000000 00:00000000 00000000  1000        0 444 1 0 20 4 30 10 -1',
    '',
  ].join('\n');
  assert.deepEqual(linux.socketsAt(list, [50000, 50001, 2830]), ['222']);
  assert.deepEqual(linux.socketsAt(list, [80]), ['444']);
  assert.deepEqual(linux.socketsAt('', [80]), []);
});

test('/proc read: a process’s time and memory, and the graphics card’s work and memory', () => {
  const { useIn, graphicsIn } = linux;
  const stat = '42 (Web (x) Content) S 1 42 42 0 -1 4194560 100 0 0 0 250 50 0 0 20 0 30 0 999 1 2 3';
  const status = 'Name:\tx\nVmRSS:\t  900 kB\nRssAnon:\t     600 kB\nRssFile:\t 300 kB\nVmSwap:\t     100 kB\n';
  assert.deepEqual(useIn(stat, status), { cpu: 3000, ram: 600 * 1024, held: 700 * 1024 });
  assert.equal(useIn(null, status), null);
  assert.equal(useIn(stat, null), null);
  const file = (id, gfx, vram) =>
    `pos:\t0\ndrm-driver:\tamdgpu\ndrm-client-id:\t${id}\ndrm-pdev:\t0000:03:00.0\ndrm-memory-vram:\t${vram} KiB\ndrm-resident-vram:\t${vram} KiB\ndrm-memory-gtt: \t5 KiB\ndrm-engine-gfx:\t${gfx} ns\ndrm-engine-dec:\t7 ns\n`;
  assert.deepEqual(graphicsIn([file(1, 100, 10), file(1, 100, 10), file(2, 50, 20), 'pos:\t0\n']), {
    work: { 'drm-engine-gfx': 150, 'drm-engine-dec': 14 },
    memory: 30 * 1024,
  });
  assert.equal(graphicsIn(['pos:\t0\nflags:\t02\n']), null);
});
