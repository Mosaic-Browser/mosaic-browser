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
 * (127.0.0.1:2830: sign-in pages and the rest the checks load) and the
 * extensions written into the profile are in scripts/tests/support/.
 *
 *   npm test                    the artifact build
 *   npm test -- dev             another build (obj-dev)
 *   npm test -- --keep          left running afterwards, to look at (drive.js, MARIONETTE_PORT=2829)
 *   npm test -- --exe <path>    another program: a package's, unpacked (its mosaic.exe)
 *   npm test -- --feature <name> one feature's checks (its file's name; several: a|b), and the first (the window coming up)
 *   npm test -- --only <text>   the checks whose names have it (several: a|b), and the first
 *
 * Each check prints "ok" or "not ok" and why; the exit code is the number
 * that weren't ok. Some need the network (example.com, the lists).
 *
 * Started by npm run coverage (scripts/coverage.js: with
 * JS_CODE_COVERAGE_OUTPUT_DIR set), it also has what the engine counted of
 * our code written to that folder: scripts/tests/support/coverage.js.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { ROOT, SRC } = require('./env');
const { Marionette } = require('./drive');
const { serveSignIn } = require('./tests/support/server');
const { TEST_EXTENSIONS } = require('./tests/support/extensions');
const FEATURES = require('./tests');
const coverage = require('./tests/support/coverage');

const PORT = 2829; // (not the test build's 2828, so one can be running)
// The profile's prefs: on its own port; its welcome had (a check shows it);
// and none of the other browsers on this computer to import from, only
// Firefox's testing one (nothing of theirs is read).
const REAL_IMPORTERS = ['brave', 'canary', 'chrome', 'chrome-beta', 'chrome-dev', 'chromium', 'chromium-360se', 'chromium-edge', 'chromium-edge-beta', 'edge', 'opera', 'opera-gx', 'vivaldi', 'safari', 'firefox'];
const USER_PREFS = [
  ['marionette.port', PORT],
  ['mosaic.welcomed', true],
  // (One named as before the browser was Mosaic Browser: moved as it starts.)
  ['projectb.migrationCheck', 'kept'],
  ...REAL_IMPORTERS.map((key) => ['browser.migrate.' + key + '.enabled', false]),
  ['browser.migrate.internal-testing.enabled', true],
  // (Firefox's own stand-in camera and microphone, for a site to ask for.)
  ['media.navigator.streams.fake', true],
  // (Firefox's translations on, as they are for users: Marionette has them off.)
  ['browser.translations.enable', true],
];
const START_TIMEOUT = 60 * 1000;
// How long a check may run (Marionette's script timeout: the session's, not
// the command's), and how long one cut off by it is waited for to end before
// the next starts.
const CHECK_TIMEOUT = 5 * 60 * 1000;
const SETTLE_TIMEOUT = 2 * 60 * 1000;
const CAPABILITIES = { alwaysMatch: { 'moz:accessibilityChecks': false, unhandledPromptBehavior: 'ignore', timeouts: { script: CHECK_TIMEOUT } } };

/**
 * A pause of `ms`.
 *
 * @param {number} ms
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Each check: run in the window (its chrome), with `s` its Shell and
// helpers; it throws (or returns a string, a reason) if something's wrong.
// (Its page's script, if it has one, failing counts against it too.)
const PRELUDE = `
  const s = window.pbShell;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (test, ms = 10000) => {
    const end = Date.now() + ms;
    for (;;) {
      const value = await test();
      if (value) return value;
      if (Date.now() > end) throw new Error('timed out waiting');
      await wait(100);
    }
  };
  const expect = (ok, what) => { if (!ok) throw new Error(what); };
  const shown = (tab) => Boolean(tab.gtab.linkedBrowser?.closest('.pb-shown'));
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
 * @returns {Array<[string, string, object?]>}
 */
function chosenChecks(feature, only) {
  const names = feature ? feature.split('|') : null;
  const unknown = (names ?? []).filter((name) => !FEATURES.some((f) => f.name === name));
  if (unknown.length) throw new Error(`No such feature: ${unknown.join(', ')} (scripts/tests/index.js has them)`);
  const all = FEATURES.flatMap((f) => f.checks.map((check) => ({ feature: f.name, check })));
  return all
    .filter(({ feature: f, check: [title] }, i) => i === 0 || ((!names || names.includes(f)) && (!only || only.split('|').some((part) => title.includes(part)))))
    .map(({ check }) => check);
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
    const done = await client.send('WebDriver:ExecuteScript', { script: 'return !window.pbRun || window.pbRun.settled;', args: [] }).then(
      (answer) => answer?.value,
      () => true, // (its window gone)
    );
    if (done) return true;
  }
  return false;
}

/**
 * The smoke test, run (the header's options): profile-smoke made new, the
 * test's server and the build started, each check run in the build's window in
 * turn and said ok or not ok, and the build quit (`--keep`: left running). The
 * exit code is how many weren't ok; 1 if the browser went during a check or the
 * run itself stopped.
 */
async function main() {
  const args = process.argv.slice(2);
  const given = args.includes('--exe') ? args[args.indexOf('--exe') + 1] : null;
  const name = args.find((a, i) => !a.startsWith('--') && !['--exe', '--only', '--feature'].includes(args[i - 1])) ?? 'artifact';
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
  const feature = args.includes('--feature') ? args[args.indexOf('--feature') + 1] : null;
  const checks = chosenChecks(feature, only);
  const exe = given ? path.resolve(given) : path.join(SRC, `obj-${name}`, 'dist', 'bin', 'firefox.exe');
  if (!fs.existsSync(exe)) throw new Error(given ? `No program at ${exe}` : `No build at ${exe} (npm run build -- ${name})`);
  // A new profile each time, answering on its own port.
  const profile = path.join(ROOT, 'profile-smoke');
  fs.rmSync(profile, { recursive: true, force: true });
  fs.mkdirSync(profile, { recursive: true });
  // (Downloads into the profile, not the computer's Downloads folder.)
  const prefs = [...USER_PREFS, ['browser.download.folderList', 2], ['browser.download.dir', path.join(profile, 'downloads')]];
  // (Coverage being recorded, scripts/coverage.js: the engine writes what a
  // worker ran as the worker ends, and the last of them end as the browser
  // shuts down; so in full, not by Firefox's quick exit, as Mozilla's own
  // coverage builds do.)
  const recordedTo = process.env.JS_CODE_COVERAGE_OUTPUT_DIR ? path.resolve(process.env.JS_CODE_COVERAGE_OUTPUT_DIR) : null;
  if (recordedTo) prefs.push(['toolkit.shutdown.fastShutdownStage', 0], ['toolkit.shutdown.lateWriteChecksStage', 0]);
  // (Our store's file as it was named before the browser was Mosaic Browser: renamed as it starts.)
  fs.writeFileSync(path.join(profile, 'projectb.json'), JSON.stringify({ settings: { migrationCheck: 'kept' } }));
  fs.writeFileSync(path.join(profile, 'projectb-notes.json'), JSON.stringify({ notes: { 'pb-migrated.example': { text: 'kept', changed: 0 } } }));
  fs.writeFileSync(path.join(profile, 'user.js'), prefs.map(([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});\n`).join(''));
  for (const [name, files] of Object.entries(TEST_EXTENSIONS)) {
    const dir = path.join(profile, 'test-extensions', name);
    fs.mkdirSync(dir, { recursive: true });
    for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, file), text);
  }
  const signIn = await serveSignIn();
  // (Our checks run in the window's chrome, which Marionette reaches only with
  // system access: since Firefox 159, from the environment alone. Mozilla's
  // crash reporter, which the artifact build's program has, off.)
  const env = { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1', MOZ_CRASHREPORTER_DISABLE: '1' };
  const child = spawn(exe, ['-no-remote', '-profile', profile, '--marionette'], { env, stdio: 'ignore', detached: args.includes('--keep') });
  // (The browser gone during a check, crashed or closed: that check not ok,
  // and the run ended there with its summary, rather than waiting on it.)
  let running = null;
  let failed = 0;
  child.on('exit', (code, signal) => {
    if (!running) return;
    console.log(`not ok - ${running}: the browser exited (code ${code} / signal ${signal}) during it`);
    signIn.close();
    console.log(`${failed + 1} of ${checks.length} not ok`);
    process.exit(1);
  });
  let client = null;
  for (const end = Date.now() + START_TIMEOUT; !client && Date.now() < end; ) {
    client = await Marionette.connect(PORT).catch(() => null);
    if (!client) await sleep(500);
  }
  if (!client) {
    // (Nothing left running: the sign-in page's server, nor the build.)
    signIn.close();
    child.kill();
    throw new Error('the build never answered');
  }
  let stopped = null;
  try {
    await client.send('WebDriver:NewSession', { capabilities: CAPABILITIES });
    // (Marionette takes a session's timeouts only from this: the capabilities' are WebDriver's over HTTP.)
    await client.send('WebDriver:SetTimeouts', { script: CHECK_TIMEOUT });
    await client.send('Marionette:SetContext', { value: 'chrome' });
    // (The window the run began in: every check runs in it.)
    const home = (await client.send('WebDriver:GetWindowHandle'))?.value ?? null;
    if (recordedTo) await client.send('WebDriver:ExecuteScript', { script: coverage.startScript(recordedTo), args: [] });
    for (const [title, body, { content } = {}] of checks) {
      running = title;
      let pageFailed = null;
      if (content) {
        // (In the tab in front: a session's pages are the tab it started in,
        // so a new one, in the run's window, whichever's in front.)
        await client.send('WebDriver:DeleteSession').catch(() => {});
        await client.send('WebDriver:NewSession', { capabilities: CAPABILITIES });
        await client.send('WebDriver:SetTimeouts', { script: CHECK_TIMEOUT });
        if (home) await client.send('WebDriver:SwitchToWindow', { handle: home, focus: false }).catch(() => {});
        await client.send('Marionette:SetContext', { value: 'content' });
        await client.send('WebDriver:ExecuteScript', { script: content, args: [] }).catch((error) => (pageFailed = error.message.split('\n')[0]));
        await client.send('Marionette:SetContext', { value: 'chrome' });
      }
      const script = `const done = arguments[arguments.length - 1];
        const run = (window.pbRun = { settled: false });
        (async () => { ${PRELUDE} ${body} })().then((v) => done({ ok: true, value: v ?? null }), (e) => done({ ok: false, error: String(e && e.message || e) })).finally(() => (run.settled = true));`;
      let result;
      try {
        result = (await client.send('WebDriver:ExecuteAsyncScript', { script, args: [] }))?.value;
      } catch (error) {
        // (Its connection closed: the browser's going, and said as it exits.)
        if (client.closed) await sleep(10000);
        result = { ok: false, error: error.message.split('\n')[0] };
        // (Cut off, it may still be running: not into the next check.)
        if (/^script timeout/.test(error.message) && !(await settled(client))) console.log(`# ${title}: still running ${SETTLE_TIMEOUT / 1000} s after it was cut off`);
      }
      const why = [pageFailed && `its page's script failed: ${pageFailed}`, result?.ok ? (typeof result.value === 'string' ? result.value : null) : (result?.error ?? 'no answer')].filter(Boolean).join('; ');
      if (!why) console.log(`ok - ${title}`);
      else {
        failed++;
        console.log(`not ok - ${title}: ${why}`);
      }
      if (client.closed) break;
    }
  } catch (error) {
    if (client.closed) await sleep(10000);
    // (The run itself stopped, not a check: kept to say so, as without --keep.)
    stopped = error;
  } finally {
    running = null;
    if (recordedTo && !client.closed) {
      // (Coverage: what's still alive in the browser asked for, before it's gone.)
      await client.send('Marionette:SetContext', { value: 'chrome' }).catch(() => {});
      const asked = await client.send('WebDriver:ExecuteAsyncScript', { script: coverage.finishScript(recordedTo), args: [] }).catch((error) => ({ value: { ok: false, error: error.message.split('\n')[0] } }));
      const { ok, value, error } = asked?.value ?? {};
      console.log(ok ? `# coverage recorded (${value.answered} of ${value.asked} processes with pages answered)` : `# coverage: what was still running not recorded (${error})`);
    }
    signIn.close();
    if (args.includes('--keep')) {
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
    await new Promise((resolve) => (child.exitCode === null ? child.once('exit', resolve) : resolve()));
  }
  if (stopped) throw stopped;
  console.log(failed ? `${failed} of ${checks.length} not ok` : `all ${checks.length} ok`);
  process.exitCode = failed;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
