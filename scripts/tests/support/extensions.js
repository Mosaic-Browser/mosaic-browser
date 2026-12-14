/**
 * @file
 * The extensions the checks use, written into the test's profile before it
 * starts (scripts/test.js).
 */
// Extensions the extension checks install (for the session only, from these
// folders, written into the profile): one with a popup and a badge, and one
// that's told when it's clicked (its badge says so).
const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#2a8"/></svg>';
const TEST_EXTENSIONS = {
  button: {
    'manifest.json': JSON.stringify({
      manifest_version: 2,
      name: 'Smoke Button',
      version: '1.0',
      browser_specific_settings: { gecko: { id: 'smoke-button@example.com' } },
      browser_action: { default_title: 'Smoke Button', default_popup: 'popup.html', default_icon: 'icon.svg' },
      background: { scripts: ['background.js'] },
    }),
    'background.js': "browser.browserAction.setBadgeText({ text: '7' });\n",
    'popup.html':
      '<!doctype html><meta charset="utf-8"><body style="width: 200px; height: 80px; margin: 0">Smoke</body>\n',
    'icon.svg': ICON,
  },
  click: {
    'manifest.json': JSON.stringify({
      manifest_version: 2,
      name: 'Smoke Click',
      version: '1.0',
      browser_specific_settings: { gecko: { id: 'smoke-click@example.com' } },
      browser_action: { default_title: 'Smoke Click', default_icon: 'icon.svg' },
      background: { scripts: ['background.js'] },
    }),
    'background.js':
      "let clicks = 0;\nbrowser.browserAction.onClicked.addListener(() => browser.browserAction.setBadgeText({ text: 'C' + ++clicks }));\n",
    'icon.svg': ICON,
  },
  // Its content script marks example.com's title; its blocking rule stops
  // example.com/?blocked.
  content: {
    'manifest.json': JSON.stringify({
      manifest_version: 2,
      name: 'Smoke Content',
      version: '1.0',
      browser_specific_settings: { gecko: { id: 'smoke-content@example.com' } },
      permissions: ['tabs', 'declarativeNetRequest', 'https://example.com/*'],
      content_scripts: [{ matches: ['https://example.com/*'], js: ['mark.js'], run_at: 'document_end' }],
      background: { scripts: ['background.js'] },
    }),
    'mark.js': "document.title += ' [marked]';\n",
    'background.js':
      "browser.declarativeNetRequest.updateSessionRules({ removeRuleIds: [1], addRules: [{ id: 1, action: { type: 'block' }, condition: { urlFilter: '|https://example.com/?blocked', resourceTypes: ['main_frame'] } }] });\n",
  },
  // Two items in a page's menu (so under its name, as Firefox has them);
  // its badge says which was chosen.
  menus: {
    'manifest.json': JSON.stringify({
      manifest_version: 2,
      name: 'Smoke Menus',
      version: '1.0',
      browser_specific_settings: { gecko: { id: 'smoke-menus@example.com' } },
      permissions: ['menus'],
      browser_action: { default_title: 'Smoke Menus', default_icon: 'icon.svg' },
      background: { scripts: ['background.js'] },
    }),
    'background.js':
      "browser.menus.create({ id: 'one', title: 'Smoke one', contexts: ['page'] });\nbrowser.menus.create({ id: 'two', title: 'Smoke two', contexts: ['page'] });\nbrowser.menus.onClicked.addListener((info) => browser.browserAction.setBadgeText({ text: info.menuItemId }));\n",
    'icon.svg': ICON,
  },
  // (A dictionary, as Mozilla's are, for a made-up language: the spell check check's.)
  dictionary: {
    'manifest.json': JSON.stringify({
      manifest_version: 2,
      name: 'Smoke Dictionary',
      version: '1.0',
      browser_specific_settings: { gecko: { id: 'smoke-dictionary@example.com' } },
      dictionaries: { 'eo-XT': 'eo-XT.dic' },
    }),
    'eo-XT.dic': '3\nsaluton\nmondo\nkato\n',
    'eo-XT.aff': 'SET UTF-8\n',
  },
};

module.exports = { TEST_EXTENSIONS };
