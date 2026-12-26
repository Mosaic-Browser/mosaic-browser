/**
 * @file
 * Running a build of Mosaic Browser:
 *
 *   npm run run                      the artifact build, with profile-dev/
 *   npm run run -- dev               another build (obj-dev)
 *   npm run run -- artifact --profile <name>   with profile-<name>/ (made if it isn't there)
 *   ... --marionette                 drivable by scripts/drive.js (port 2828)
 *
 * Each profile is a folder here (profile-*\/, never committed), so a build
 * never touches Firefox's own profiles or the installed browser's. The
 * program is mosaic.exe, our copy of Mozilla's with our icon (the build
 * makes it: scripts/build.js), so the taskbar shows ours; firefox.exe if
 * there's none. (On Linux, mosaic and firefox, told who it is as it starts:
 * scripts/env.js, identity.)
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { ROOT, SRC, program, identity, IDENTITY_ENV } = require('./env');

/**
 * The build the command line names (artifact if none) started with its profile
 * (profile-dev, or `--profile`'s, made if it isn't there), and left running on
 * its own: its pid is said. With `--marionette`, drivable. Throws if there's no
 * such build.
 */
function main() {
  const args = process.argv.slice(2);
  const name = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--profile') ?? 'artifact';
  const at = args.indexOf('--profile');
  const profile = path.join(ROOT, `profile-${at === -1 ? 'dev' : args[at + 1]}`);
  const bin = path.join(SRC, `obj-${name}`, 'dist', 'bin');
  const exe = ['mosaic', 'firefox'].map((file) => path.join(bin, program(file))).find((file) => fs.existsSync(file));
  if (!exe) throw new Error(`No build at ${bin} (npm run build -- ${name})`);
  fs.mkdirSync(profile, { recursive: true });
  // Mozilla's crash reporter, built into an artifact build's program, off:
  // it would send Mozilla a crash's details (the package leaves it out).
  // (Driven, drive.js works in the window's chrome: Marionette needs system
  // access for it, which since Firefox 159 comes from the environment alone.)
  const driven = args.includes('--marionette');
  const env = {
    ...process.env,
    ...IDENTITY_ENV,
    MOZ_CRASHREPORTER_DISABLE: '1',
    ...(driven ? { MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' } : {}),
  };
  const child = spawn(exe, [...identity(exe), '-no-remote', '-profile', profile, ...(driven ? ['--marionette'] : [])], {
    env,
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
  console.log(`Mosaic Browser (${name}, ${path.basename(exe)}) with ${path.relative(ROOT, profile)}: pid ${child.pid}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
