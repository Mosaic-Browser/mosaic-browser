/**
 * @file
 * The tools Firefox is built with, fetched once (and again when a new
 * Firefox asks for newer ones):
 *
 *   npm run bootstrap
 *
 * mach's own bootstrap, for a desktop browser, without asking: clang, Rust,
 * Node, the Windows SDK and the rest, into %USERPROFILE%\.mozbuild. Needs
 * MozillaBuild (BUILDING.md: Setting up a new computer). On Linux, into
 * ~/.mozbuild, and what it needs of the system's packages is installed too
 * (it asks for your password).
 */
const { mach } = require('./env');

try {
  mach(['--no-interactive', 'bootstrap', '--application-choice', 'browser'], { mozconfig: 'dev' });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
