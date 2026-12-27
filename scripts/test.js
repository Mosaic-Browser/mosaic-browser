/**
 * @file
 * A smoke test of a build: it's started on a profile of its own, made new
 * each time (profile-smoke/), driven through Firefox's remote control
 * (Marionette, as scripts/drive.js) through what the window does (tabs,
 * splits, the palette, find, zoom, menus, resting, a site's questions, safe
 * browsing, sandboxes, history, bookmarks, the sidebar, extensions, saved
 * passwords), and quit. It opens a window of its own while it runs.
 *
 * The checks are in scripts/tests/, a file for each feature, run in the
 * order scripts/tests/index.js lists them. The test's own web server
 * (127.0.0.1:2830: sign-in pages and the rest the checks load), the sites of
 * the internet it stands in for (example.com, the filter lists: sites.js) and
 * the extensions written into the profile are in scripts/tests/support/.
 *
 *   npm test                    the artifact build
 *   npm test -- dev             another build (obj-dev)
 *   npm test -- --keep          left running afterwards, to look at (drive.js, MARIONETTE_PORT=2829)
 *   npm test -- --exe <path>    another program: a package's, unpacked (its mosaic.exe)
 *   npm test -- --feature <name> one feature's checks (its file's name; several: a|b), and the first (the window coming up)
 *   npm test -- --only <text>   the checks whose names have it (several: a|b), and the first
 *   npm test -- --skipped-too   the checks skipped on Linux as well (scripts/tests/support/skips.js: which, and why)
 *   npm test -- --real-sites    the internet's own sites and filter lists, not the test's stand-ins for them
 *   npm test -- --stand-in-sound on a computer with no sound device (GitHub's): Firefox's own stand-in for one
 *   npm test -- --no-graphics-card on a computer with none (GitHub's Linux one): WebGL whatever Firefox's look at the graphics says
 *   npm test -- --browser-log <file> the browser's own output, and Marionette's account of each command, in that file
 *   npm test -- --freezes       what the window was doing, told after a check during which it stood still (Firefox's profiler, running throughout)
 *
 * Each check prints "ok" or "not ok" and why (on Linux, some "skipped", and
 * why); the exit code is the number that weren't ok. If the browser goes
 * during a check (a crash), the rest of that feature's checks are not ok, not
 * run, and the build is started again for the features after it.
 *
 * Started by npm run coverage (scripts/coverage.js: with
 * JS_CODE_COVERAGE_OUTPUT_DIR set), it also has what the engine counted of
 * our code written to that folder: scripts/tests/support/coverage.js.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { ROOT, SRC, program, identity, IDENTITY_ENV } = require('./env');
const { Marionette } = require('./drive');
const { serveSignIn } = require('./tests/support/server');
const { serveSites } = require('./tests/support/sites');
const { TEST_EXTENSIONS } = require('./tests/support/extensions');
const FEATURES = require('./tests');
const coverage = require('./tests/support/coverage');
const freezes = require('./tests/support/freezes');
const front = require('./tests/support/front');
const { whySkipped } = require('./tests/support/skips');

const PORT = 2829; // (not the test build's 2828, so one can be running)
// The profile's prefs: on its own port; its welcome had (a check shows it);
// and none of the other browsers on this computer to import from, only
// Firefox's testing one (nothing of theirs is read).
const REAL_IMPORTERS = [
  'brave',
  'canary',
  'chrome',
  'chrome-beta',
  'chrome-dev',
  'chromium',
  'chromium-360se',
  'chromium-edge',
  'chromium-edge-beta',
  'edge',
  'opera',
  'opera-gx',
  'vivaldi',
  'safari',
  'firefox',
];
const USER_PREFS = [
  ['marionette.port', PORT],
  ['mosaic.welcomed', true],
  ...REAL_IMPORTERS.map((key) => ['browser.migrate.' + key + '.enabled', false]),
  ['browser.migrate.internal-testing.enabled', true],
  // (Firefox's own stand-in camera and microphone, for a site to ask for.)
  ['media.navigator.streams.fake', true],
  // (Firefox's translations on, as they are for users: Marionette has them off.)
  ['browser.translations.enable', true],
  // (Every visit kept in history: Firefox leaves out a site's once it has had
  // a few within seconds with nobody at the mouse or keyboard, as the test's
  // own address does; a check that a visit's there would fail now and then,
  // and one that a private tab's isn't would prove nothing.)
  ['places.history.floodingPrevention.enabled', false],
];
const START_TIMEOUT = 60 * 1000;
// How long a check may run (Marionette's script timeout: the session's, not
// the command's), and how long one cut off by it is waited for to end before
// the next starts.
const CHECK_TIMEOUT = 5 * 60 * 1000;
const SETTLE_TIMEOUT = 2 * 60 * 1000;
// (How long the window's own thread did nothing at a stretch, during a
// check, before the run says so: ms.)
const STOOD_STILL = 3000;
// (And with --freezes, which tells what it was doing: the shorter ones too.)
const STOOD_STILL_TOLD = 1000;
// How many times a run starts the browser again after it's gone during a
// check: a build that falls over every time isn't started for ever.
const MAX_RESTARTS = 3;
const CAPABILITIES = {
  alwaysMatch: {
    'moz:accessibilityChecks': false,
    unhandledPromptBehavior: 'ignore',
    timeouts: { script: CHECK_TIMEOUT },
  },
};

/**
 * A pause of `ms`.
 *
 * @param {number} ms
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Each check: run in the window (its chrome), with `s` its Shell and
// helpers; it throws (or returns a string, a reason) if something's wrong.
// (Its page's script, if it has one, failing counts against it too.)
//
// `until` looks every 100 ms, and its limit is counted in the time the
// window was running, not the clock's: a look and the wait after it count
// for 200 ms at most, however long they took. On a computer busy with
// something else (GitHub's, now and then, for half a minute at a time) the
// window stands still or runs many times slower, and what's waited for has
// had no more of a chance than the wait has: it isn't late.
const PRELUDE = `
  const s = window.pbShell;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (test, ms = 10000) => {
    let left = ms;
    for (;;) {
      const began = Date.now();
      const value = await test();
      if (value) return value;
      if (left < 0) throw new Error('timed out waiting');
      await wait(100);
      left -= Math.min(Date.now() - began, 200);
    }
  };
  const expect = (ok, what) => { if (!ok) throw new Error(what); };
  const shown = (tab) => Boolean(tab.gtab.linkedBrowser?.closest('.pb-shown'));
  // (Before each check: somebody's just used the computer. What a check clicks and types is nobody's to
  // Firefox, which on Linux knows of no other use: five minutes into a run, the vault would lock as it's made.)
  Cc['@mozilla.org/widget/useridleservice;1'].getService(Ci.nsIUserIdleServiceInternal).resetIdleTimeOut(0);
  // (Before each check: the sandboxes' "end the unused" timer, set by a tab
  // the check before closed, has gone off. Many checks make a sandbox with
  // no tab of its own, which that timer would end under them.)
  for (let waited = 0; waited < 8000 && ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs').Sandboxes.endTimer; waited += 50) await wait(50);
`;

/**
 * The checks to run, as the options say (every one, by default): those of
 * the features `feature` names, and of those, the ones whose titles have
 * `only`; the first of all (the window coming up) always, first.
 *
 * @param {string|null} feature file names, a|b
 * @param {string|null} only text in a title, a|b
 * @returns {Array<{ feature: string, check: [string, string, object?] }>} each with its feature (its file's name)
 */
function chosenChecks(feature, only) {
  const names = feature ? feature.split('|') : null;
  const unknown = (names ?? []).filter((name) => !FEATURES.some((f) => f.name === name));
  if (unknown.length) throw new Error(`No such feature: ${unknown.join(', ')} (scripts/tests/index.js has them)`);
  const all = FEATURES.flatMap((f) => f.checks.map((check) => ({ feature: f.name, check })));
  return all.filter(
    ({ feature: f, check: [title] }, i) =>
      i === 0 || ((!names || names.includes(f)) && (!only || only.split('|').some((part) => title.includes(part)))),
  );
}

/**
 * Whether the check cut off by Marionette's timeout has ended (each of its
 * own waits does, in time), looked at till SETTLE_TIMEOUT: the next check
 * starts after it, not alongside it.
 *
 * @param {Marionette} client
 * @returns {Promise<boolean>} false: still running after SETTLE_TIMEOUT
 */
async function settled(client) {
  for (const end = Date.now() + SETTLE_TIMEOUT; Date.now() < end; await sleep(500)) {
    const done = await client
      .send('WebDriver:ExecuteScript', { script: 'return !window.pbRun || window.pbRun.settled;', args: [] })
      .then(
        (answer) => answer?.value,
        () => true, // (its window gone)
      );
    if (done) return true;
  }
  return false;
}

/**
 * The build started on profile-smoke, made new, and answering: its window's
 * chrome ready for the checks.
 *
 * @param {{ exe: string, keep: boolean, recordedTo: string|null, standInSound: boolean, noGraphicsCard: boolean,
 *   browserLog: string|null, freezes: boolean,
 *   sites: Awaited<ReturnType<typeof serveSites>>|null }} options the program;
 *   whether it's left running after the run (`--keep`); the folder coverage
 *   is recorded to, if it is; and the internet's sites stood in for (null:
 *   its own)
 * @returns {Promise<{ child: import('node:child_process').ChildProcess, client: Marionette, home: string|null,
 *   gone: Promise<{ code: number|null, signal: string|null }> }>} the browser:
 *   its process, the connection to it, its window (the run's), and its exit
 */
async function started({ exe, keep, recordedTo, standInSound, noGraphicsCard, browserLog, freezes: profiled, sites }) {
  // A new profile each time, answering on its own port. (A browser just gone
  // may hold a file of the last one a moment longer: tried again.)
  const profile = path.join(ROOT, 'profile-smoke');
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 500 });
  fs.mkdirSync(profile, { recursive: true });
  // (Downloads into the profile, not the computer's Downloads folder.)
  const prefs = [
    ...USER_PREFS,
    ['browser.download.folderList', 2],
    ['browser.download.dir', path.join(profile, 'downloads')],
  ];
  // (Coverage being recorded, scripts/coverage.js: the engine writes what a
  // worker ran as the worker ends, and the last of them end as the browser
  // shuts down; so in full, not by Firefox's quick exit, as Mozilla's own
  // coverage builds do.)
  if (recordedTo) prefs.push(['toolkit.shutdown.fastShutdownStage', 0], ['toolkit.shutdown.lateWriteChecksStage', 0]);
  // (No sound device, as on a server: nothing plays, so nothing is heard
  // playing. Firefox's own tests' stand-in for one, which plays to nowhere.)
  if (standInSound) prefs.push(['media.cubeb.force_mock_context', true]);
  // (No graphics card: drawn by the processor, WebGL too. As it starts, Firefox
  // on Linux has a program of its own look at the graphics, waits 4 seconds for
  // it, and has no WebGL at all if it's slower, as it is there some days.)
  if (noGraphicsCard) prefs.push(['webgl.force-enabled', true]);
  if (browserLog) prefs.push(['remote.log.level', 'Trace']);
  fs.writeFileSync(
    path.join(profile, 'user.js'),
    prefs.map(([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});\n`).join(''),
  );
  sites?.seed(profile);
  for (const [name, files] of Object.entries(TEST_EXTENSIONS)) {
    const dir = path.join(profile, 'test-extensions', name);
    fs.mkdirSync(dir, { recursive: true });
    for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, file), text);
  }
  // (Our checks run in the window's chrome, which Marionette reaches only with
  // system access: since Firefox 159, from the environment alone. Mozilla's
  // crash reporter, which the artifact build's program has, off.)
  const env = {
    ...process.env,
    ...IDENTITY_ENV,
    MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1',
    MOZ_CRASHREPORTER_DISABLE: '1',
  };
  // (Its output: nowhere, or added to the file asked for, a run's every start.)
  const output = browserLog ? fs.openSync(browserLog, 'a') : null;
  const child = spawn(exe, [...identity(exe), '-no-remote', '-profile', profile, '--marionette'], {
    env,
    stdio: output === null ? 'ignore' : ['ignore', output, output],
    detached: keep,
  });
  if (output !== null) fs.closeSync(output);
  const gone = new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal })));
  let client = null;
  for (const end = Date.now() + START_TIMEOUT; !client && Date.now() < end;) {
    client = await Marionette.connect(PORT).catch(() => null);
    if (!client) await sleep(500);
  }
  try {
    if (!client) throw new Error('the build never answered');
    await client.send('WebDriver:NewSession', { capabilities: CAPABILITIES });
    // (Marionette takes a session's timeouts only from this: the capabilities' are WebDriver's over HTTP.)
    await client.send('WebDriver:SetTimeouts', { script: CHECK_TIMEOUT });
    await client.send('Marionette:SetContext', { value: 'chrome' });
    // (The window the run began in: every check runs in it.)
    const home = (await client.send('WebDriver:GetWindowHandle'))?.value ?? null;
    if (recordedTo)
      await client.send('WebDriver:ExecuteScript', { script: coverage.startScript(recordedTo), args: [] });
    await client.send('WebDriver:ExecuteScript', { script: front.startScript(), args: [] });
    if (sites) {
      const ready = (await client.send('WebDriver:ExecuteAsyncScript', { script: sites.startScript(), args: [] }))
        ?.value;
      if (!ready?.ok) throw new Error(`the test's own sites couldn't be put in: ${ready?.error}`);
    }
    if (profiled) await client.send('WebDriver:ExecuteScript', { script: freezes.startScript(), args: [] });
    return { child, client, home, gone, profiled };
  } catch (error) {
    // (Nothing left running that the run can't use.)
    client?.socket.end();
    child.kill();
    throw error;
  }
}

/**
 * One check run in the browser's window.
 *
 * @param {{ client: Marionette, home: string|null, profiled?: boolean }} browser as `started` gives it
 * @param {[string, string, object?]} check its title, its script, and `content`: a script for its page first
 * @returns {Promise<string>} why it isn't ok; '' if it is. (The window's
 *   own thread doing nothing for STOOD_STILL or more at a stretch
 *   meanwhile is said, a line of its own: what a check that's late there
 *   was up against. With --freezes, what it was doing then is told after
 *   it: scripts/tests/support/freezes.js.)
 */
async function ran({ client, home, profiled }, [title, body, { content } = {}]) {
  let pageFailed = null;
  if (content) {
    // (In the tab in front: a session's pages are the tab it started in,
    // so a new one, in the run's window, whichever's in front.)
    await client.send('WebDriver:DeleteSession').catch(() => {});
    await client.send('WebDriver:NewSession', { capabilities: CAPABILITIES });
    await client.send('WebDriver:SetTimeouts', { script: CHECK_TIMEOUT });
    if (home) await client.send('WebDriver:SwitchToWindow', { handle: home, focus: false }).catch(() => {});
    await client.send('Marionette:SetContext', { value: 'content' });
    await client
      .send('WebDriver:ExecuteScript', { script: content, args: [] })
      .catch((error) => (pageFailed = error.message.split('\n')[0]));
    await client.send('Marionette:SetContext', { value: 'chrome' });
  }
  const script = `const done = arguments[arguments.length - 1];
        const run = (window.pbRun = { settled: false });
        // (The longest the window's thread went without a turn, and when that began: a timer every 100 ms, and how late it came.)
        const beat = { at: Date.now(), most: 0, from: 0 };
        const turn = () => { const now = Date.now(); if (now - beat.at > beat.most) { beat.most = now - beat.at; beat.from = beat.at; } beat.at = now; };
        const beating = setInterval(turn, 100);
        const stood = () => { turn(); return { stood: beat.most, stoodFrom: beat.from }; };
        (async () => { ${PRELUDE} ${body} })().then((v) => done({ ok: true, value: v ?? null, ...stood() }), (e) => done({ ok: false, error: String(e && e.message || e), ...stood() })).finally(() => { clearInterval(beating); run.settled = true; });`;
  let result;
  try {
    result = (await client.send('WebDriver:ExecuteAsyncScript', { script, args: [] }))?.value;
  } catch (error) {
    result = { ok: false, error: error.message.split('\n')[0] };
    // (Cut off, it may still be running: not into the next check.)
    if (!client.closed && /^script timeout/.test(error.message) && !(await settled(client)))
      console.log(`# ${title}: still running ${SETTLE_TIMEOUT / 1000} s after it was cut off`);
  }
  if (result?.stood >= (profiled ? STOOD_STILL_TOLD : STOOD_STILL)) {
    console.log(`# the window stood still for ${(result.stood / 1000).toFixed(1)} s during: ${title}`);
    if (profiled && !client.closed) {
      const told = await client
        .send('WebDriver:ExecuteScript', {
          script: freezes.toldScript(result.stoodFrom, result.stoodFrom + result.stood),
          args: [],
        })
        .then(
          (answer) => answer?.value,
          (error) => [`what it was doing couldn't be read: ${error.message.split('\n')[0]}`],
        );
      for (const line of Array.isArray(told) ? told : []) console.log(`#   ${line}`);
    }
  }
  return [
    pageFailed && `its page's script failed: ${pageFailed}`,
    result?.ok ? (typeof result.value === 'string' ? result.value : null) : (result?.error ?? 'no answer'),
  ]
    .filter(Boolean)
    .join('; ');
}

/**
 * How a browser whose connection closed ended: its exit, waited for a little
 * (it's on its way out); ended by us if it's still there after that.
 *
 * @param {{ child: import('node:child_process').ChildProcess, gone: Promise<{ code: number|null, signal: string|null }> }} browser
 * @returns {Promise<{ code: number|null, signal: string|null }>}
 */
async function ended({ child, gone }) {
  const exit = await Promise.race([gone, sleep(10000).then(() => null)]);
  if (!exit) child.kill();
  return exit ?? gone;
}

/**
 * The smoke test, run (the header's options): the test's server and the build
 * started, each check run in the build's window in turn and said ok or not
 * ok, and the build quit (`--keep`: left running). The exit code is how many
 * weren't ok; 1 if the run itself stopped.
 *
 * The browser gone during a check (crashed, or closed) doesn't end the run:
 * that check is not ok, and so is the rest of its feature's, not run (a
 * file's checks can go on from one another); then the build is started
 * again, on a new profile, its window coming up checked as at the start, and
 * the run goes on from the next feature. After MAX_RESTARTS of that, the
 * checks left are said not run instead.
 */
async function main() {
  const args = process.argv.slice(2);
  const given = args.includes('--exe') ? args[args.indexOf('--exe') + 1] : null;
  const name =
    args.find(
      (a, i) => !a.startsWith('--') && !['--exe', '--only', '--feature', '--browser-log'].includes(args[i - 1]),
    ) ?? 'artifact';
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
  const feature = args.includes('--feature') ? args[args.indexOf('--feature') + 1] : null;
  const chosen = chosenChecks(feature, only);
  const skipped = args.includes('--skipped-too') ? [] : chosen.filter(({ check }) => whySkipped(check));
  const checks = chosen.filter((each) => !skipped.includes(each));
  const exe = given ? path.resolve(given) : path.join(SRC, `obj-${name}`, 'dist', 'bin', program('firefox'));
  if (!fs.existsSync(exe))
    throw new Error(given ? `No program at ${exe}` : `No build at ${exe} (npm run build -- ${name})`);
  const recordedTo = process.env.JS_CODE_COVERAGE_OUTPUT_DIR
    ? path.resolve(process.env.JS_CODE_COVERAGE_OUTPUT_DIR)
    : null;
  const browserLog = args.includes('--browser-log') ? path.resolve(args[args.indexOf('--browser-log') + 1]) : null;
  if (browserLog) {
    fs.mkdirSync(path.dirname(browserLog), { recursive: true });
    fs.writeFileSync(browserLog, '');
  }
  const sites = args.includes('--real-sites') ? null : await serveSites();
  const options = {
    exe,
    keep: args.includes('--keep'),
    recordedTo,
    standInSound: args.includes('--stand-in-sound'),
    noGraphicsCard: args.includes('--no-graphics-card'),
    browserLog,
    freezes: args.includes('--freezes'),
    sites,
  };
  const signIn = await serveSignIn();
  let browser;
  try {
    browser = await started(options);
  } catch (error) {
    signIn.close();
    sites?.close();
    throw error;
  }
  for (const { check } of skipped) console.log(`skipped - ${check[0]}: ${whySkipped(check)}`);
  if (skipped.length)
    console.log(`# ${skipped.length} checks skipped on this computer, each with why (--skipped-too runs them)`);
  let failed = 0;
  let restarts = 0;
  let stopped = null;
  try {
    for (let i = 0; i < checks.length; i++) {
      const { feature: its, check } = checks[i];
      const why = await ran(browser, check).catch((error) => {
        if (!browser.client.closed) throw error;
        return error.message.split('\n')[0];
      });
      if (!browser.client.closed) {
        if (!why) console.log(`ok - ${check[0]}`);
        else {
          failed++;
          console.log(`not ok - ${check[0]}: ${why}`);
        }
        continue;
      }
      // The browser gone during it: not ok, and the rest of its feature's with it.
      const { code, signal } = await ended(browser);
      failed++;
      console.log(`not ok - ${check[0]}: the browser exited (code ${code} / signal ${signal}) during it`);
      for (; i + 1 < checks.length && checks[i + 1].feature === its; i++) {
        failed++;
        console.log(
          `not ok - ${checks[i + 1].check[0]}: not run: the browser exited during an earlier check of ${its}`,
        );
      }
      const left = checks.length - i - 1;
      if (!left) break;
      if (restarts === MAX_RESTARTS) {
        failed += left;
        console.log(
          `# the browser has exited ${restarts + 1} times: not started again, the ${left} checks left not run`,
        );
        break;
      }
      // Started again for the features after it, as a run of those alone starts.
      restarts++;
      console.log(`# the browser started again, on a new profile, for the checks from ${checks[i + 1].feature} on`);
      browser = await started(options);
      const opening = await ran(browser, checks[0].check).catch((error) => error.message.split('\n')[0]);
      if (opening || browser.client.closed) {
        failed += left;
        console.log(
          `# started again, its window didn't come up (${opening || 'the browser exited'}): the ${left} checks left not run`,
        );
        break;
      }
    }
  } catch (error) {
    // (The run itself stopped, not a check: kept to say so, as without --keep.)
    stopped = error;
  } finally {
    const { client, child, gone } = browser;
    if (recordedTo && !client.closed) {
      // (Coverage: what's still alive in the browser asked for, before it's gone.)
      await client.send('Marionette:SetContext', { value: 'chrome' }).catch(() => {});
      const asked = await client
        .send('WebDriver:ExecuteAsyncScript', { script: coverage.finishScript(recordedTo), args: [] })
        .catch((error) => ({ value: { ok: false, error: error.message.split('\n')[0] } }));
      const { ok, value, error } = asked?.value ?? {};
      console.log(
        ok
          ? `# coverage recorded (${value.answered} of ${value.asked} processes with pages answered)`
          : `# coverage: what was still running not recorded (${error})`,
      );
    }
    signIn.close();
    sites?.close();
    if (options.keep) {
      await client.send('WebDriver:DeleteSession').catch(() => {});
      client.socket.end();
      if (stopped) console.error(stopped.message);
      else console.log(failed ? `${failed} of ${checks.length} not ok` : `all ${checks.length} ok`);
      child.unref();
      process.exit(stopped ? 1 : failed);
    }
    await client.send('Marionette:Quit', { flags: ['eForceQuit'] }).catch(() => {});
    client.socket.end();
    // (Not answering, it can't be asked to quit.)
    if (client.closed && child.exitCode === null) child.kill();
    await gone;
  }
  if (stopped) throw stopped;
  console.log(failed ? `${failed} of ${checks.length} not ok` : `all ${checks.length} ok`);
  process.exitCode = failed;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
