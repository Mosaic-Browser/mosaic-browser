/**
 * @file
 * The checks, a file for each feature, in the order they run: scripts/test.js
 * runs them in one browser and one profile, one after another, each file's in
 * order (the browser gone during one, a crash, it starts another on a new
 * profile for the files after that one's). What each file covers is at its top.
 *
 * first-steps is first, and its first check (the window coming up) always
 * runs, even with --only or --feature. Within a file, a check can go on from
 * the ones before it (first-steps, passwords, extensions and site-questions
 * do: see their files); files don't build on one another.
 */
const FEATURES = [
  'first-steps', // the run's opening: a page, a split, a tab closed and reopened
  'resting',
  'window', // the window and its tab strip
  'bookmarks',
  'sites', // a site's own settings, cookies and data
  'shields', // ad and tracker blocking
  'sandboxes', // and private tabs
  'downloads',
  'media', // volume, media controls, picture-in-picture, video sandboxing
  'site-questions', // a site's questions, in our prompt
  'new-tab-page',
  'security', // safe browsing, HTTPS-only, secure DNS and the like
  'menus', // right-click menus
  'profiles',
  'tab-groups',
  'splits',
  'tooltips', // Firefox's own, ours in their place
  'custom-panels',
  'languages', // and spell check, translation
  'tools', // screenshots, the print dialog, reader view, the task manager, zoom
  'gaming', // gaming mode: making way for a game, its button, panel and settings
  'agents', // AI agents, over MCP: what they may do, and what the user sees of it
  'history',
  'sessions', // recently closed, saved sessions and splits
  'workspaces',
  'sidebar',
  'external-links', // links from other apps: where they open
  'hardening', // the browser's own code kept safe
  'our-pages', // error and warning pages, the decoder, the name
  'settings',
  'extensions',
  'passwords', // and cards, two-factor codes, the vault
  'welcome', // and importing
  'updates',
  'palette', // and keyboard shortcuts
  'address-bar',
  'peek',
  'find',
  'fingerprinting',
];

// (Each check: its title, its body, and what else it's told by, if anything: `content`, a script for its page first
// (scripts/test.js); `notOnLinux` or `notHeadlessOnLinux`, why it's skipped there; `onlyOnLinux`, why it's skipped elsewhere (support/skips.js).)
/** @type {{ name: string, checks: Array<[string, string, { content?: string, notOnLinux?: string, notHeadlessOnLinux?: string, onlyOnLinux?: string }?]> }[]} */
module.exports = FEATURES.map((name) => ({ name, checks: require(`./${name}`) }));
