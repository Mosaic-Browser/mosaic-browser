/**
 * @file
 * Coverage, recorded in the browser while the checks run: which of our
 * functions and lines ran. scripts/test.js runs what's here when it's
 * started with JS_CODE_COVERAGE_OUTPUT_DIR set (scripts/coverage.js does,
 * and makes the report of what's recorded).
 *
 * Firefox's JavaScript engine counts every function and line it runs when
 * that variable is set, in any build, and writes the counts of a page, a
 * window or a worker to a file there when it ends (LCOV's format). What's
 * still alive when the browser quits it never writes: Firefox as released
 * exits without taking the engine down. So the rest is asked for
 * (getLcovInfo, the engine's own testing function, for every global there
 * is; only our files' records kept):
 *
 * - of the browser's own process, as the run ends;
 * - of each process that has pages, as the run ends, and of one that ends
 *   before that, as it's told to shut down (it can't write a file itself:
 *   it hands the text to the browser's process).
 *
 * What's asked for is counted from there on anew, so nothing's counted
 * twice. Not recorded: a pages' process that crashed or was killed, and
 * what a page's own world ran of ours once that page is gone (the
 * engine's file for it is one its process isn't let write).
 */

/**
 * In any of the browser's processes: the coverage of our code in every
 * global alive there, as LCOV records, and counted anew from here.
 *
 * @returns {string}
 */
function coverageHere() {
  const { utils } = Components;
  // (The debugger lists every global; it has to be in a compartment of its own.)
  const sandbox = utils.Sandbox(Services.scriptSecurityManager.getSystemPrincipal(), {
    freshCompartment: true,
    invisibleToDebugger: true,
  });
  ChromeUtils.importESModule('moz-src:///devtools/platform/jsdebugger.sys.mjs', {
    global: 'contextual',
  }).addDebuggerToGlobal(sandbox);
  const { getLcovInfo } = utils.getJSTestingFunctions();
  let ours = '';
  for (const global of new sandbox.Debugger().findAllGlobals()) {
    let all;
    try {
      all = getLcovInfo(global.unsafeDereference());
    } catch {
      continue; // (one that's going, or isn't to be looked into)
    }
    for (const record of all.split('end_of_record\n')) {
      const at = record.indexOf('SF:');
      if (at !== -1 && /^SF:(chrome|resource):\/\/mosaic\//.test(record.slice(at, at + 40)))
        ours += `${record.slice(at)}end_of_record\n`;
    }
  }
  utils.nukeSandbox(sandbox);
  return ours;
}

/**
 * In a process that has pages (a process script, loaded into each as it
 * starts): its coverage sent to the browser's process when that asks, and
 * as this process is told to shut down.
 *
 * @param {() => string} here coverageHere
 */
function inPagesProcess(here) {
  // (The browser's own process is asked directly.)
  if (Services.appinfo.processType !== Services.appinfo.PROCESS_TYPE_CONTENT) return;
  const send = (why) => {
    let text = '';
    try {
      text = here();
    } catch (error) {
      Components.utils.reportError(error);
    }
    sendAsyncMessage('MosaicCoverage:Text', { pid: Services.appinfo.processID, why, text });
  };
  Services.obs.addObserver(() => send('gone'), 'content-child-will-shutdown');
  addMessageListener('MosaicCoverage:Ask', () => send('asked'));
}

/**
 * In the browser's process, in a sandbox that lasts the whole run (`dir`,
 * `Services`, `IOUtils` and `PathUtils` given to it): what the pages'
 * processes send is written to `dir`, a file each time; and the writes
 * under way are handed to whoever asks (the 'mosaic-coverage-writing'
 * notification, into its subject's `writing`).
 */
function keepInBrowser() {
  let files = 0;
  const writing = new Set();
  Services.ppmm.addMessageListener('MosaicCoverage:Text', ({ data }) => {
    if (!data.text) return;
    const write = IOUtils.writeUTF8(PathUtils.join(dir, `pages-${data.pid}-${files++}.info`), data.text).finally(() =>
      writing.delete(write),
    );
    writing.add(write);
  });
  Services.obs.addObserver((subject) => subject.wrappedJSObject.writing.push(...writing), 'mosaic-coverage-writing');
}

/**
 * In the window's chrome, as the run ends: the browser's own coverage
 * written to `dir`, every process with pages asked for its own and waited
 * for (15 s at most), and what they sent all written.
 *
 * @param {string} dir
 * @param {() => string} here coverageHere
 * @returns {Promise<{ asked: number, answered: number }>} how many
 *   processes were asked, and how many answered in time
 */
async function finishInBrowser(dir, here) {
  await IOUtils.writeUTF8(PathUtils.join(dir, 'browser.info'), here());
  let answered = 0;
  const count = ({ data }) => (answered += data.why === 'asked' ? 1 : 0);
  Services.ppmm.addMessageListener('MosaicCoverage:Text', count);
  const asked = Services.ppmm.childCount - 1; // (the browser's own process is one of its "children")
  Services.ppmm.broadcastAsyncMessage('MosaicCoverage:Ask');
  for (let waited = 0; answered < asked && waited < 15000; waited += 100) await new Promise((r) => setTimeout(r, 100));
  Services.ppmm.removeMessageListener('MosaicCoverage:Text', count);
  const held = { writing: [] };
  Services.obs.notifyObservers({ wrappedJSObject: held }, 'mosaic-coverage-writing');
  await Promise.all(held.writing);
  return { asked, answered };
}

/**
 * The script that starts the recording into `dir` (Marionette's, run once
 * in the window's chrome before the checks): the sandbox that keeps what
 * the pages' processes send, and the script loaded into each of them.
 *
 * @param {string} dir the folder the engine writes to
 *   (JS_CODE_COVERAGE_OUTPUT_DIR)
 * @returns {string}
 */
function startScript(dir) {
  const inPages = `(${inPagesProcess})(${coverageHere});`;
  return `
    const keeper = Cu.Sandbox(Services.scriptSecurityManager.getSystemPrincipal(), { sandboxName: 'Mosaic Browser: coverage' });
    Object.assign(keeper, { dir: ${JSON.stringify(dir)}, Services, IOUtils, PathUtils });
    // (Its code has no file of the browser's own: let run all the same, as Marionette's is.)
    Cu.evalInSandbox(${JSON.stringify(`(${keepInBrowser})();`)}, keeper, '1.8', 'coverage.js', 1, false);
    Services.ppmm.loadProcessScript('data:,' + encodeURIComponent(${JSON.stringify(inPages)}), true);
  `;
}

/**
 * The script that ends it (Marionette's, an asynchronous one, in the
 * window's chrome after the last check): finishInBrowser, its answer or
 * its error given to Marionette's callback as { ok, value | error }.
 *
 * @param {string} dir as startScript's
 * @returns {string}
 */
function finishScript(dir) {
  return `const done = arguments[arguments.length - 1];
    (${finishInBrowser})(${JSON.stringify(dir)}, ${coverageHere}).then((value) => done({ ok: true, value }), (error) => done({ ok: false, error: String(error) }));`;
}

module.exports = { startScript, finishScript };
