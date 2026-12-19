/**
 * @file
 * What the window was doing while it stood still: scripts/test.js runs
 * what's here when it's started with --freezes.
 *
 * Firefox's own profiler is started with the browser (startScript): every
 * 20 ms it notes what each process's main thread is in the middle of (the
 * JavaScript functions, Firefox's own labels for what it does itself, and
 * under those the places in the program's own code, each as a file of the
 * program and how far into it: `xul.dll+0x1a2b3c`),
 * every file that thread reads or writes, and how much of the processor
 * the thread had between two looks. It keeps the last few minutes.
 * After a check during which the window's thread did nothing for a stretch
 * (STOOD_STILL, in scripts/test.js), what was noted in that stretch is read
 * back and told (toldScript): how much of the stretch the thread was
 * running for, where it was (most often first), and anything it did there
 * that took long.
 */

const ENTRIES = 1 << 22; // what the profiler keeps, a process: some minutes of it
const EVERY = 20; // ms between its looks

/**
 * The script that starts the profiler (Marionette's, in the window's
 * chrome, once as the browser starts).
 *
 * @returns {string}
 */
function startScript() {
  return `Services.profiler.StartProfiler(${ENTRIES}, ${EVERY}, ['js', 'stackwalk', 'cpu', 'mainthreadio'], ['GeckoMain']);`;
}

/**
 * In the window's chrome: what the browser's own main thread was doing
 * from `from` to `to`, as the profiler noted it.
 *
 * @param {number} from ms, the clock's
 * @param {number} to
 * @returns {string[]} lines to print: when it was, how long the thread ran for in
 *   that stretch (little: it was waiting for something, or the whole
 *   computer stood still), where it was, each with how many of the
 *   profiler's looks found it there (the innermost first, " < " what called
 *   it) and under it the same with the places in the program's own code,
 *   as it was found most often, the program's files those places are in (each with the id its
 *   symbols are kept under, to look the places' names up by), then what it
 *   did that took 300 ms or more; or why there's nothing to tell
 */
function whatItDid(from, to) {
  if (!Services.profiler.IsActive()) return ['the profiler is not running'];
  const profile = Services.profiler.getProfileData();
  const thread = profile.threads.find((t) => t.name === 'GeckoMain');
  if (!thread) return ['nothing noted of the window’s thread'];
  const began = profile.meta.startTime;
  const strings = thread.stringTable;
  const S = thread.samples.schema;
  const K = thread.stackTable.schema;
  const F = thread.frameTable.schema;
  const M = thread.markers.schema;
  // (A place in the program's own code is an address: told as the file
  // it's in and how far into it, which is the same from run to run.)
  const libs = profile.libs ?? [];
  const used = new Set();
  const named = (frame) => {
    const name = String(strings[thread.frameTable.data[frame][F.location]]);
    if (!name.startsWith('0x')) return name.slice(0, 110);
    const address = parseInt(name, 16);
    const lib = libs.find((l) => l.start <= address && address < l.end);
    if (!lib) return name;
    used.add(lib);
    return lib.name + '+0x' + (address - lib.start).toString(16);
  };
  const stackOf = (index) => {
    const frames = [];
    for (let i = index; i !== null && i !== undefined && frames.length < 60; i = thread.stackTable.data[i][K.prefix])
      frames.push(named(thread.stackTable.data[i][K.frame]));
    return frames;
  };
  // (A place in the program's own code, as `named` tells it, or an address it couldn't place.)
  const unnamed = (frame) => /^[^ ]+\+0x[0-9a-f]+$|^0x[0-9a-f]+$/.test(frame);
  // (What the processor's time is counted in differs by system.)
  const perMs = { ns: 1e6, µs: 1e3 }[profile.meta.sampleUnits?.threadCPUDelta] ?? null;
  const places = new Map();
  let looks = 0;
  let first = Infinity;
  let ran = 0; // how much of the processor the thread had
  let widest = 0; // ms, the longest the profiler went between two looks
  let last = null;
  for (const sample of thread.samples.data) {
    const at = began + sample[S.time];
    first = Math.min(first, at);
    if (at < from || at > to) continue;
    looks++;
    ran += sample[S.threadCPUDelta] ?? 0;
    if (last !== null) widest = Math.max(widest, at - last);
    last = at;
    // (Counted by the functions and labels it was in, 8 of them at most: work
    // goes through many places in the program's own code, and one look at
    // each would say little. The whole of it, with those places, is kept
    // beside: the one found most often is told too.)
    const frames = stackOf(sample[S.stack]);
    const key = frames
      .filter((f) => !unnamed(f))
      .slice(0, 8)
      .join(' < ');
    const whole = frames.join(' < ');
    const place = places.get(key) ?? { count: 0, wholes: new Map() };
    place.count++;
    place.wholes.set(whole, (place.wholes.get(whole) ?? 0) + 1);
    places.set(key, place);
  }
  const lines = [];
  if (!looks)
    lines.push(
      first > to
        ? 'the profiler no longer has that stretch (it keeps from ' + Math.round((first - to) / 1000) + ' s after it)'
        : 'the profiler looked at the window’s thread not once in that stretch',
    );
  lines.push('from ' + new Date(from).toISOString() + ' to ' + new Date(to).toISOString());
  if (looks)
    lines.push(
      (perMs ? 'the thread ran for ' + Math.round(ran / perMs) + ' ms of those ' + Math.round(to - from) : '') +
        '; the profiler looked ' +
        looks +
        ' times, ' +
        Math.round(widest) +
        ' ms its longest between two',
    );
  for (const [key, place] of [...places].sort((a, b) => b[1].count - a[1].count).slice(0, 4)) {
    lines.push(place.count + ' of ' + looks + ' looks: ' + key);
    const [whole, times] = [...place.wholes].sort((a, b) => b[1] - a[1])[0];
    if (whole !== key) lines.push('  ' + times + ' of them at: ' + whole);
  }
  if (used.size) lines.push('the program’s files: ' + [...used].map((l) => l.debugName + '/' + l.breakpadId).join(' '));
  const long = [];
  for (const marker of thread.markers.data) {
    // (Only what has both a start and an end, phase 1, and both within the
    // stretch: what went on around it, a download say, isn't what held it.)
    if (marker[M.phase] !== 1) continue;
    const start = began + marker[M.startTime];
    const end = began + marker[M.endTime];
    if (start < from - 200 || end > to + 200 || end - start < 300) continue;
    // (A marker that's only a text has it as a number, its place among the thread's strings.)
    const data = marker[M.data] ?? {};
    let said = '';
    try {
      said =
        data.type === 'Text' && typeof data.name === 'number'
          ? String(strings[data.name]).slice(0, 260)
          : JSON.stringify(data).slice(0, 260);
    } catch {}
    long.push([end - start, strings[marker[M.name]] + ', ' + Math.round(end - start) + ' ms: ' + said]);
  }
  for (const [, line] of long.sort((a, b) => b[0] - a[0]).slice(0, 8)) lines.push('took long: ' + line);
  return lines;
}

/**
 * The script that tells what the window's thread did from `from` to `to`
 * (Marionette's, in the window's chrome): whatItDid's lines.
 *
 * @param {number} from ms, the clock's
 * @param {number} to
 * @returns {string}
 */
function toldScript(from, to) {
  return `return (${whatItDid})(${Number(from)}, ${Number(to)});`;
}

module.exports = { startScript, toldScript };
