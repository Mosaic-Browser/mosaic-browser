/**
 * @file
 * Where everything is, and the environment Firefox's tools run in.
 *
 * Firefox is built with mach, which on Windows runs in MozillaBuild's shell
 * (C:\mozilla-build: its msys2, Python and tools). The toolchain it builds
 * with (clang, Rust, the Windows SDK...) is fetched by mach itself, into
 * %USERPROFILE%\.mozbuild. And git keeps files exactly as they are in the
 * repository (no CRLF): set for these commands only, so the user's own git
 * settings, which do convert, are left alone.
 *
 * On Linux mach runs as it is, with the system's Python, and its toolchain
 * is in ~/.mozbuild (BUILDING.md: On Linux).
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const WINDOWS = process.platform === 'win32';

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src'); // Firefox
// Our code: mosaic/ here, and in Firefox's tree as /mosaic (src/mosaic, a
// link to this folder that scripts/sync.js makes: Firefox builds only what's
// inside its own tree).
const CORE = path.join(ROOT, 'mosaic');
const CORE_IN_FIREFOX = path.join(SRC, 'mosaic');
// (COMMIT: the tag's own commit, as it was when the version was chosen: a
// tag moved since, to other code, isn't taken. scripts/sync.js.)
const { firefox: FIREFOX, tag: TAG, commit: COMMIT } = require(path.join(ROOT, 'package.json')).config;
const MOZILLABUILD = process.env.MOZILLABUILD_DIR ?? 'C:\\mozilla-build';

// (Which files are programs is kept on Linux, where it counts: mach is one.)
const GIT_SETTINGS = {
  'core.autocrlf': 'false',
  ...(WINDOWS ? { 'core.filemode': 'false', 'core.longpaths': 'true', 'core.fscache': 'true' } : {}),
};

/**
 * This process's environment with our git settings added (GIT_SETTINGS, as
 * git's GIT_CONFIG_* variables): what git and mach are run with, so the
 * settings hold for those commands only.
 *
 * @returns {Record<string, string>}
 */
function env() {
  const vars = { ...process.env };
  const settings = Object.entries(GIT_SETTINGS);
  vars.GIT_CONFIG_COUNT = String(settings.length);
  settings.forEach(([key, value], i) => {
    vars[`GIT_CONFIG_KEY_${i}`] = key;
    vars[`GIT_CONFIG_VALUE_${i}`] = value;
  });
  return vars;
}

/**
 * `command` run in `cwd`, its output shown as it comes; throws if it fails.
 *
 * @param {string} command
 * @param {string[]} args
 * @param {string} [cwd=ROOT] a folder's path
 */
function run(command, args, cwd = ROOT) {
  console.log(`\n> ${command} ${args.join(' ')}   (in ${path.relative(ROOT, cwd) || '.'})`);
  const result = spawnSync(command, args, { cwd, env: env(), stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`${command} ${args[0] ?? ''} failed (exit ${result.status})`);
}

/**
 * A path on Windows as MozillaBuild's shell writes it (C:\src -> /c/src).
 *
 * @param {string} p
 * @returns {string}
 */
const msysPath = (p) => p.replace(/^([A-Za-z]):/, (_, drive) => `/${drive.toLowerCase()}`).replace(/\\/g, '/');

/**
 * A program's file name here: `name`, with .exe on Windows.
 *
 * @param {string} name
 * @returns {string}
 */
const program = (name) => (WINDOWS ? `${name}.exe` : name);

/**
 * What a build's program has to be started with to be Mosaic Browser, before
 * any other argument (Firefox takes -app only as the first). On Linux an
 * artifact build's program, Mozilla's, would be Firefox to the desktop (its
 * taskbar button, its icon) and keep its profiles in Firefox's folder: the
 * build puts a file beside it that says otherwise (scripts/build.js:
 * identityAsOurs). Nothing on Windows, or if there's no such file.
 *
 * @param {string} exe the program's path
 * @returns {string[]}
 */
function identity(exe) {
  const ini = path.join(path.dirname(exe), 'browser', 'mosaic.ini');
  return !WINDOWS && fs.existsSync(ini) ? ['-app', ini] : [];
}

/**
 * What a build's program has in its environment for the same (identity): its
 * folder in the home folder is ~/.mosaic-browser, always, as the installed
 * command has it (mosaic/installer/linux/mosaic-browser says why).
 *
 * @type {Record<string, string>}
 */
const IDENTITY_ENV = WINDOWS ? {} : { MOZ_LEGACY_HOME: '1' };

/**
 * mach, with `args`, in MozillaBuild's shell (on Linux, as it is), building with `mozconfig`
 * (mosaic/build/mozconfig.<name>, as Firefox's tree has it). `options.quiet`: its output kept
 * and handed back rather than shown.
 *
 * @param {string[]} args
 * @param {object} [options]
 * @param {string|null} [options.mozconfig=null] the build's name (artifact,
 *   dev); null: none set
 * @param {boolean} [options.quiet=false]
 * @returns {string|null} mach's output with `options.quiet`; null otherwise (it
 *   was shown)
 * @throws {Error} if there's no MozillaBuild (on Windows), or mach fails (with
 *   `options.quiet`, its output in the message)
 */
function mach(args, { mozconfig = null, quiet = false } = {}) {
  const bash = path.join(MOZILLABUILD, 'msys2', 'usr', 'bin', 'bash.exe');
  if (WINDOWS && !fs.existsSync(bash))
    throw new Error(`No MozillaBuild at ${MOZILLABUILD} (see BUILDING.md: Setting up a new computer)`);
  const vars = env();
  if (WINDOWS) {
    vars.MOZILLABUILD = `${MOZILLABUILD}\\`;
    vars.MSYSTEM = 'MSYS';
    vars.CHERE_INVOKING = '1';
    vars.MSYS2_PATH_TYPE = 'inherit';
  }
  // (MOZBUILD_STATE_PATH left as it is: mach's own default is
  // %USERPROFILE%\.mozbuild, and one set here was kept in the build, shown
  // with the user's name in about:buildconfig.)
  vars.MACH_BUILD_PYTHON_NATIVE_PACKAGE_SOURCE = vars.MACH_BUILD_PYTHON_NATIVE_PACKAGE_SOURCE ?? 'pip';
  if (mozconfig) vars.MOZCONFIG = path.join(CORE_IN_FIREFOX, 'build', `mozconfig.${mozconfig}`);
  const line = ['./mach', ...args]
    .map((a) => (/^[\w./:=@+-]+$/.test(a) ? a : `'${a.replace(/'/g, "'\\''")}'`))
    .join(' ');
  if (!quiet) console.log(`\n> ${line}   (mozconfig: ${mozconfig ?? 'none'})`);
  const [command, given] = WINDOWS ? [bash, ['-l', '-c', `cd '${msysPath(SRC)}' && ${line}`]] : ['./mach', args];
  const result = spawnSync(command, given, {
    cwd: SRC,
    env: vars,
    stdio: quiet ? 'pipe' : 'inherit',
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(
      `mach ${args[0] ?? ''} failed (exit ${result.status})${quiet ? `:\n${result.stdout}\n${result.stderr}` : ''}`,
    );
  }
  return result.stdout;
}

module.exports = {
  WINDOWS,
  ROOT,
  SRC,
  CORE,
  CORE_IN_FIREFOX,
  FIREFOX,
  TAG,
  COMMIT,
  MOZILLABUILD,
  env,
  run,
  mach,
  msysPath,
  program,
  identity,
  IDENTITY_ENV,
};
